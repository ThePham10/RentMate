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
  const { isAuthenticated } = useAuth();

  /**
   * Connect to WebSocket (STOMP)
   * Uses JWT from storage.js
   */
  const connect = useCallback(() => {

    // Debugging------------------------------------------------
    console.log('[ChatContext.connect] called. connected =', connected);
    console.log('[ChatContext.connect] stompClientRef.current =', !!stompClientRef.current);
    
    // Only prevent if we're already connected AND have a valid client
    if (stompClientRef.current && connected) {
      // Debugging------------------------------------------------
      console.log(
        '[ChatContext.connect] already connected with valid client. Skipping.',
        { hasClient: !!stompClientRef.current }
      );
      return;
    }

    // If there's a stale client reference but we're not connected, clean it up
    if (stompClientRef.current && !connected) {
      console.log('[ChatContext.connect] Cleaning up stale client reference');
      stompClientRef.current = null;
    }

    const token = getToken(); // raw token from storage

    // Debugging------------------------------------------------
    console.log(
      '[ChatContext.connect] getToken() =',
      token ? token.slice(0, 25) + '...' : token
    );

    if (!token) {
      setError('No auth token found. Please log in first.');
      return;
    }

    setIsConnecting(true);
    setError(null);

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
        // Debugging------------------------------------------------
        console.log('[ChatContext.onConnect] frame =', frame);

        stompClientRef.current = client;
        setConnected(true);
        setIsConnecting(false);
        setError(null);
      },
      onError: (err) => {
        console.error('Chat connect error:', err);
        const errorMessage = typeof err === 'string' 
          ? err 
          : err?.message || err?.toString() || 'Connection error';
        setError(errorMessage);
        setConnected(false);
        setIsConnecting(false);
        stompClientRef.current = null;
      },
    });
  }, [connected]);

  // Auto-connect WebSocket when user is authenticated
  useEffect(() => {
    if (isAuthenticated && !connected && !isConnecting && !stompClientRef.current) {
      const token = getToken();
      if (token) {
        connect();
      }
    }
  }, [isAuthenticated, connected, isConnecting, connect]);

  /**
   * Disconnect from WebSocket
   */
  const disconnect = useCallback(() => {

    // Debugging------------------------------------------------
    console.log(
      '[ChatContext.disconnect] called. hasClient =',
      !!stompClientRef.current
    );

    if (!stompClientRef.current) return;

    messageService.disconnect(() => {
      stompClientRef.current = null;
      setConnected(false);
    });
  }, []);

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
    try {
      const partners = await messageService.getConversationPartners();
      setConversationPartners(partners);
    } catch (error) {
      console.error('[ChatContext.loadConversationPartners] error:', error);
    }
  }, []);

  // Load conversation partners when connected
  useEffect(() => {
    if (connected) {
      loadConversationPartners();
    }
  }, [connected, loadConversationPartners]);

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