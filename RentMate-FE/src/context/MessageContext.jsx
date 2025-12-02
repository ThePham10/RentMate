import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { messageService } from '../services/messageServices';
import { getToken } from '../utils/storage';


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

  /**
   * Connect to WebSocket (STOMP)
   * Uses JWT from storage.js
   */
  const connect = useCallback(() => {

    // Debugging------------------------------------------------
    console.log('[ChatContext.connect] called. connected =', connected);
    
    if (connected || stompClientRef.current) {
      // Debugging------------------------------------------------
      console.log(
        '[ChatContext.connect] already connected or client exists. Skipping.',
        { hasClient: !!stompClientRef.current }
      );
      return;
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
        
        // Debugging------------------------------------------------
        console.log('[ChatContext.onMessage] body =', body);
        // body is ChatMessage from backend
        setMessages((prev) => [...prev, body]);
      },
      onConnect: (frame) => {
        // Debugging------------------------------------------------
        console.log('[ChatContext.onConnect] frame =', frame);

        stompClientRef.current = client;
        setConnected(true);
        setIsConnecting(false);
      },
      onError: (err) => {
        console.error('Chat connect error:', err);
        setError(typeof err === 'string' ? err : err?.message || 'Connection error');
        setConnected(false);
        setIsConnecting(false);
        stompClientRef.current = null;
      },
    });
  }, [connected]);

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

    messageService.disconnect(stompClientRef.current, () => {
      stompClientRef.current = null;
      setConnected(false);
    });
  }, []);

  /**
   * Send a private message
   * Only sends { receiverEmail, content } as in the original HTML test
   */
  const sendPrivateMessage = useCallback((receiverEmail, content) => {

    // Debugging------------------------------------------------
    console.log('[ChatContext.sendPrivateMessage] called with:', {
      receiverEmail,
      content,
      hasClient: !!stompClientRef.current,
    });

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


    try {
      messageService.sendPrivateMessage(stompClientRef.current, {
        receiverEmail: trimmedEmail,
        content: trimmedContent,
      });
    } catch (err) {
      console.error('[ChatContext.sendPrivateMessage] error:', err);
      setError(err.message || 'Failed to send message');
    }

  }, []);

  const value = {
    messages,      // array of ChatMessage objects from backend 
    connected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendPrivateMessage,
  };

  return <MessageContext.Provider value={value}>{children}</MessageContext.Provider>;
};