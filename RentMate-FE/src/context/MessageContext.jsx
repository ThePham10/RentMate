/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  useEffect,
} from 'react';
import { messageService } from '../services/messageServices';
import { getToken, getUser } from '../utils/storage';
import { useAuth } from './AuthContext';
import { profileService } from '../services/profileService';


const MessageContext = createContext(null);

export const useMessage = () => {
  const context = useContext(MessageContext);
  if (!context) {
    throw new Error('useMessage must be used within a MessageProvider');
  }
  return context;
};

export const MessageProvider = ({ children }) => {
  // We keep whatever the backend sends us for each message
  const [messages, setMessages] = useState([]); // array of ChatMessage objects
  const [connected, setConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  const stompClientRef = useRef(null);
  const hasAttemptedConnectionRef = useRef(false);
  const hasLoadedPartnersRef = useRef(false);
  const isLoadingPartnersRef = useRef(false);
  const lastConnectionAttemptRef = useRef(null);
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  /**
   * Connect to WebSocket (STOMP)
   * Uses JWT from storage.js
   */
  const connect = useCallback(() => {

    // // Debugging------------------------------------------------
    // console.log('[ChatContext.connect] called. connected =', connected);
    // console.log('[ChatContext.connect] isConnecting =', isConnecting);
    // console.log('[ChatContext.connect] stompClientRef.current =', !!stompClientRef.current);
    
    // Prevent if already connected or currently connecting
    if (connected || isConnecting) {
      console.log('[ChatContext.connect] Already connected or connecting. Skipping.');
      return;
    }

    // Prevent rapid reconnection attempts (cooldown of 10 seconds)
    const now = Date.now();
    if (lastConnectionAttemptRef.current && (now - lastConnectionAttemptRef.current) < 10000) {
      console.log('[ChatContext.connect] Too soon since last attempt. Skipping.');
      return;
    }

    // If there's a stale client reference, clean it up first
    if (stompClientRef.current) {
      console.log('[ChatContext.connect] Cleaning up stale client reference');
      try {
        if (stompClientRef.current.active) {
          stompClientRef.current.deactivate();
        }
      } catch (e) {
        console.error('Error deactivating stale client:', e);
      }
      stompClientRef.current = null;
    }

    const token = getToken(); // raw token from storage

    // // Debugging------------------------------------------------
    // console.log(
    //   '[ChatContext.connect] getToken() =',
    //   token ? token.slice(0, 25) + '...' : token
    // );

    if (!token) {
      setError('No auth token found. Please log in first.');
      return;
    }

    setIsConnecting(true);
    setError(null);
    lastConnectionAttemptRef.current = Date.now();

    // messageService.connect will attach Authorization header ("Bearer ..." etc.)
    const client = messageService.connect(token, {
      onMessage: (body) => {
        // Add received message with timestamp if not present
        const messageWithId = {
          ...body,
          id: body.id || Date.now().toString(),
          createdAt: body.createdAt || new Date().toISOString(),
        };
        setMessages((prev) => [...prev, messageWithId]);
      },
      onConnect: (frame) => {
        // // Debugging------------------------------------------------
        // console.log('[ChatContext.onConnect] frame =', frame);

        stompClientRef.current = client;
        setConnected(true);
        setIsConnecting(false);
        setError(null);
        hasAttemptedConnectionRef.current = true; // Mark as attempted
      },
      onError: (err) => {
        console.error('Chat connect error:', err);
        const errorMessage = typeof err === 'string' 
          ? err 
          : err?.message || err?.toString() || 'Connection error';
        setError(errorMessage);
        setConnected(false);
        setIsConnecting(false);
        
        // Properly deactivate and clean up the client
        if (stompClientRef.current) {
          try {
            stompClientRef.current.deactivate();
          } catch (e) {
            console.error('Error deactivating STOMP client:', e);
          }
          stompClientRef.current = null;
        }
        
        // Don't reset hasAttemptedConnectionRef here - prevent infinite retry loops
        // User can manually reconnect if needed
      },
    });
  }, [connected, isConnecting]);

  // Auto-connect WebSocket when user is authenticated (only after auth finishes loading)
  useEffect(() => {
    // Don't attempt connection while auth is still loading
    if (authLoading) {
      return;
    }
    
    // Reset the flag if user logs out or becomes unauthenticated
    if (!isAuthenticated || !user) {
      hasAttemptedConnectionRef.current = false;
      return;
    }
    
    // Only connect if:
    // 1. User is authenticated
    // 2. We have a valid user object (not just a token - ensures validation completed)
    // 3. Not already connected
    // 4. Not currently connecting
    // 5. No existing client reference
    // 6. Haven't already attempted connection (prevent infinite loops)

    // if (!connected && !isConnecting && !stompClientRef.current && !hasAttemptedConnectionRef.current) {
    //   const token = getToken();
    //   if (token) {
    //     hasAttemptedConnectionRef.current = true;
    //     connect();
    //   }
    // }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authLoading, user, connected, isConnecting]);

  /**
   * Disconnect from WebSocket
   */
  const disconnect = useCallback(() => {

    // // Debugging------------------------------------------------
    // console.log(
    //   '[ChatContext.disconnect] called. hasClient =',
    //   !!stompClientRef.current
    // );

    if (!stompClientRef.current) return;

    messageService.disconnect(() => {
      stompClientRef.current = null;
      setConnected(false);
      hasAttemptedConnectionRef.current = false;
      hasLoadedPartnersRef.current = false;
      isLoadingPartnersRef.current = false;
      lastConnectionAttemptRef.current = null; // Reset cooldown on explicit disconnect
    });
  }, []);

  // Cleanup WebSocket connection on component unmount or page unload
  useEffect(() => {
    // Handle page refresh/close - disconnect WebSocket to clean up RabbitMQ queues
    const handleBeforeUnload = () => {
      console.log('[MessageContext] Page unloading, disconnecting WebSocket...');
      if (stompClientRef.current) {
        try {
          // Try to unsubscribe immediately to clean up the queue
          const client = stompClientRef.current;
          if (client && client.connected) {
            // Force immediate cleanup - unsubscribe and close
            messageService.disconnect(() => {
              console.log('[MessageContext] WebSocket disconnected on page unload');
            });
          }
        } catch (error) {
          console.error('[MessageContext] Error disconnecting on page unload:', error);
        }
      }
    };

    // Handle component unmount
    const cleanup = () => {
      console.log('[MessageContext] Component unmounting, disconnecting WebSocket...');
      if (stompClientRef.current) {
        disconnect();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    // Return cleanup function for component unmount
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      cleanup();
    };
  }, [disconnect]);

  /**
   * Send a private message
   * Only sends { receiverEmail, content } as in the original HTML test
   */
  const sendPrivateMessage = useCallback((receiverEmail, content) => {
    if (!stompClientRef.current) {
      setError('Not connected to chat server.');
      return;
    }

    const trimmedEmail = receiverEmail?.trim();
    const trimmedContent = content?.trim();

    if (!trimmedEmail || !trimmedContent) {
      setError('Receiver email and message content are required.');
      return;
    }

    const currentUser = getUser();
    const currentUserEmail = currentUser?.email;
    let optimisticMessageId = null;

    // Add message to local state immediately for instant UI feedback
    if (currentUserEmail) {
      optimisticMessageId = Date.now().toString();
      const optimisticMessage = {
        id: optimisticMessageId,
        senderEmail: currentUserEmail,
        receiverEmail: trimmedEmail,
        content: trimmedContent,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, optimisticMessage]);
    }

    try {
      messageService.sendPrivateMessage({
        receiverEmail: trimmedEmail,
        content: trimmedContent,
      });
    } catch (err) {
      console.error('[ChatContext.sendPrivateMessage] error:', err);
      setError(err.message || 'Failed to send message');
      // Remove optimistic message on error
      if (optimisticMessageId) {
        setMessages((prev) => prev.filter(msg => msg.id !== optimisticMessageId));
      }
    }
  }, []);

  const loadChatHistory = useCallback(async (receiverEmail) => {
    try {
      const history = await messageService.getChatHistory(receiverEmail);
      
      // Transform history messages to include proper IDs and timestamps
      const transformedHistory = history.map((msg, index) => ({
        ...msg,
        id: `history-${index}-${Date.now()}`,
        createdAt: msg.createdAt || new Date().toISOString(),
      }));
      
      setMessages(transformedHistory);
    } catch (error) {
      console.error('[ChatContext.loadChatHistory] error:', error);
      setError('Failed to load chat history');
    }
  }, []);

  const [conversationPartners, setConversationPartners] = useState([]);

  const loadConversationPartners = useCallback(async () => {
    // Prevent multiple simultaneous calls
    if (isLoadingPartnersRef.current) {
      console.log('[MessageContext] Skipping loadConversationPartners - already loading');
      return;
    }
    
    try {
      console.log('[MessageContext] Calling getConversationPartners API...');
      isLoadingPartnersRef.current = true;
      const partners = await messageService.getConversationPartners();
      console.log('[MessageContext] Conversation partners loaded:', partners?.length || 0, partners);
      setConversationPartners(Array.isArray(partners) ? partners : []);
      hasLoadedPartnersRef.current = true;
    } catch (error) {
      console.error('[ChatContext.loadConversationPartners] error:', error);
      hasLoadedPartnersRef.current = false; // Reset on error to allow retry
      setConversationPartners([]); // Clear on error
      throw error; // Re-throw so useEffect can handle it
    } finally {
      isLoadingPartnersRef.current = false;
      console.log('[MessageContext] loadConversationPartners completed, flag reset');
    }
  }, []);

  // Load conversation partners when authenticated (works regardless of WebSocket connection)
  useEffect(() => {
    console.log('[MessageContext] Conversation partners useEffect triggered', {
      authLoading,
      isAuthenticated,
      hasUser: !!user,
      hasLoadedPartners: hasLoadedPartnersRef.current,
      isLoadingPartners: isLoadingPartnersRef.current,
      partnersCount: conversationPartners.length
    });

    // Don't attempt while auth is still loading
    if (authLoading) {
      console.log('[MessageContext] Auth still loading, skipping conversation partners load');
      return;
    }
    
    // Reset flags when user logs out
    if (!isAuthenticated || !user) {
      console.log('[MessageContext] User not authenticated, resetting conversation partners');
      hasLoadedPartnersRef.current = false;
      isLoadingPartnersRef.current = false;
      setConversationPartners([]);
      return;
    }
    
    // Safety: Reset stuck loading flag (if it's been loading for more than 10 seconds, something went wrong)
    if (isLoadingPartnersRef.current) {
      console.warn('[MessageContext] Loading flag is stuck, resetting it');
      isLoadingPartnersRef.current = false;
    }
    
    // Load if authenticated, haven't loaded yet (or array is empty), and not currently loading
    const shouldLoad = isAuthenticated && 
                       user && 
                       !isLoadingPartnersRef.current && 
                       (!hasLoadedPartnersRef.current || conversationPartners.length === 0);
    
    if (shouldLoad) {
      console.log('[MessageContext] Loading conversation partners...');
      // Don't set isLoadingPartnersRef here - the function itself manages it
      loadConversationPartners().catch((error) => {
        // Error already logged in loadConversationPartners
        console.error('[MessageContext] Failed to load conversation partners:', error);
        hasLoadedPartnersRef.current = false; // Allow retry on error
      });
    } else {
      console.log('[MessageContext] Skipping conversation partners load', {
        isAuthenticated,
        hasUser: !!user,
        hasLoadedPartners: hasLoadedPartnersRef.current,
        isLoadingPartners: isLoadingPartnersRef.current,
        partnersCount: conversationPartners.length,
        shouldLoad: false,
        reason: !isAuthenticated ? 'not authenticated' : 
                !user ? 'no user' : 
                isLoadingPartnersRef.current ? 'already loading' : 
                hasLoadedPartnersRef.current && conversationPartners.length > 0 ? 'already loaded with data' : 
                'unknown'
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, authLoading, user, conversationPartners.length]);

  // Update conversation partners when new message is received
  useEffect(() => {
    if (messages.length > 0 && connected) {
      const currentUser = getUser();
      const currentUserEmail = currentUser?.email;
      
      // Extract unique conversation partners from messages
      const partnersSet = new Set();
      messages.forEach(msg => {
        if (msg.senderEmail && msg.senderEmail !== currentUserEmail) {
          partnersSet.add(msg.senderEmail);
        }
        if (msg.receiverEmail && msg.receiverEmail !== currentUserEmail) {
          partnersSet.add(msg.receiverEmail);
        }
      });

      // Load partner details if we have new partners
      if (partnersSet.size > 0) {
        Promise.all(
          Array.from(partnersSet).map(email => 
            profileService.searchUserByEmail(email).catch(() => null)
          )
        ).then(partners => {
          const validPartners = partners.filter(p => p !== null);
          setConversationPartners(prev => {
            const existingEmails = new Set(prev.map(p => p.email));
            const newPartners = validPartners.filter(p => !existingEmails.has(p.email));
            return [...prev, ...newPartners];
          });
        });
      }
    }
  }, [messages, connected]);

  const value = {
    messages,      // array of ChatMessage objects from backend 
    connected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendPrivateMessage,
    loadChatHistory,
    conversationPartners,
    loadConversationPartners,
  };

  return <MessageContext.Provider value={value}>{children}</MessageContext.Provider>;
};