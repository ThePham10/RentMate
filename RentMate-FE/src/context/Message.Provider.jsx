/* eslint-disable react-refresh/only-export-components */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageContext } from './MessageContext';
import { messageService } from '../services/messageServices';
import { getToken, getUser } from '../utils/storage';
import { useAuth } from './AuthContext';
import { profileService } from '../services/profileService';

export const MessageProvider = ({ children }) => {
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [conversationPartners, setConversationPartners] = useState([]);
  const [unreadCounts, setUnreadCounts] = useState({});

  const stompClientRef = useRef(null);
  const hasAttemptedConnectionRef = useRef(false);
  const hasLoadedPartnersRef = useRef(false);
  const isLoadingPartnersRef = useRef(false);
  const lastConnectionAttemptRef = useRef(null);

  const { isAuthenticated, isLoading: authLoading, user } = useAuth();

  // Move a partner to the top of the list
  const moveToTop = useCallback((email) => {
    setConversationPartners((prev) => {
      const index = prev.findIndex((p) => p.email === email);
      if (index <= 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.unshift(moved);
      return next;
    });
  }, []);

  // Clear unread count for one partner
  const clearUnread = useCallback((email) => {
    setUnreadCounts((prev) => {
      if (!prev[email]) return prev;
      const next = { ...prev };
      delete next[email];
      return next;
    });
  }, []);

  // Handle incoming websocket message + optimistic reconciliation
  const handleIncomingMessage = useCallback(
    (body) => {
      const currentUser = getUser();
      const isMyMessage = body.senderEmail === currentUser?.email;

      setMessages((prev) => {
        // Deduplicate by real server id
        if (body.id && prev.some((m) => m.id === body.id)) return prev;

        // If it's my own message, try to match & replace the optimistic one
        if (isMyMessage) {
          const optimisticIndex = prev.findIndex((m) => {
            const sameReceiver = m.receiverEmail === body.receiverEmail;
            const sameContent = m.content === body.content;
            const isOptimistic = typeof m.id === 'string' && /^\d{13,}$/.test(m.id);
            const closeTime =
              m.createdAt && body.createdAt
                ? Math.abs(new Date(m.createdAt) - new Date(body.createdAt)) < 15000
                : true;

            return sameReceiver && sameContent && isOptimistic && closeTime;
          });

          if (optimisticIndex !== -1) {
            const next = [...prev];
            const optimisticMsg = next[optimisticIndex];

            next[optimisticIndex] = {
              ...body,
              // Keep client timestamp to prevent message "jumping"
              createdAt: optimisticMsg.createdAt,
              id: body.id || Date.now().toString(),
            };
            return next;
          }
        }

        // Otherwise append as new message
        return [
          ...prev,
          {
            ...body,
            id: body.id || Date.now().toString(),
            createdAt: body.createdAt || new Date().toISOString(),
          },
        ];
      });

      // Update unread badge + ordering
      if (!isMyMessage) {
        setUnreadCounts((prev) => ({
          ...prev,
          [body.senderEmail]: (prev[body.senderEmail] || 0) + 1,
        }));
        moveToTop(body.senderEmail);
      } else if (body.receiverEmail) {
        moveToTop(body.receiverEmail);
      }
    },
    [moveToTop]
  );

  const connect = useCallback(() => {
    if (connected || isConnecting) return;

    // Rate-limit connect attempts
    const now = Date.now();
    if (lastConnectionAttemptRef.current && now - lastConnectionAttemptRef.current < 5000) return;

    // Cleanup old client if exists
    if (stompClientRef.current) {
      try {
        stompClientRef.current.deactivate();
      } catch {
        console.log('Failed to deactivate existing stomp client');
      }
      stompClientRef.current = null;
    }

    const token = getToken();
    if (!token) {
      setError('No auth token found.');
      return;
    }

    setIsConnecting(true);
    lastConnectionAttemptRef.current = now;

    const client = messageService.connect(token, {
      onMessage: handleIncomingMessage,
      onConnect: () => {
        stompClientRef.current = client;
        setConnected(true);
        setIsConnecting(false);
        setError(null);
        hasAttemptedConnectionRef.current = true;
      },
      onError: (err) => {
        console.error('Chat connect error:', err);
        setError('Connection lost');
        setConnected(false);
        setIsConnecting(false);
        stompClientRef.current = null;
      },
    });
  }, [connected, isConnecting, handleIncomingMessage]);

  const disconnect = useCallback(() => {
    if (!stompClientRef.current) return;
    messageService.disconnect(() => {
      stompClientRef.current = null;
      setConnected(false);
      hasAttemptedConnectionRef.current = false;
      hasLoadedPartnersRef.current = false;
      isLoadingPartnersRef.current = false;
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stompClientRef.current) disconnect();
    };
  }, [disconnect]);

  // Reset connection attempt flag on logout
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated || !user) {
      hasAttemptedConnectionRef.current = false;
    }
  }, [isAuthenticated, authLoading, user]);

  const sendPrivateMessage = useCallback(
    (receiverEmail, content) => {
      if (!stompClientRef.current) {
        setError('Not connected.');
        return;
      }

      const trimmedEmail = receiverEmail?.trim();
      const trimmedContent = content?.trim();
      if (!trimmedEmail || !trimmedContent) return;

      const currentUserEmail = getUser()?.email;
      let optimisticId = null;

      // Optimistic UI insert
      if (currentUserEmail) {
        optimisticId = Date.now().toString();
        setMessages((prev) => [
          ...prev,
          {
            id: optimisticId,
            senderEmail: currentUserEmail,
            receiverEmail: trimmedEmail,
            content: trimmedContent,
            createdAt: new Date().toISOString(),
          },
        ]);
      }

      try {
        messageService.sendPrivateMessage({ receiverEmail: trimmedEmail, content: trimmedContent });
        moveToTop(trimmedEmail);
      } catch (err) {
        console.error(err);
        setError('Failed to send');
        if (optimisticId) setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      }
    },
    [moveToTop]
  );

  const loadChatHistory = useCallback(async (receiverEmail) => {
    try {
      const history = await messageService.getChatHistory(receiverEmail);
      setMessages(
        history.map((msg, index) => ({
          ...msg,
          id: msg.id || `history-${index}-${Date.now()}`,
          createdAt: msg.createdAt || new Date().toISOString(),
        }))
      );
    } catch (err) {
      console.error(err);
    }
  }, []);

  const loadConversationPartners = useCallback(async () => {
    if (isLoadingPartnersRef.current) return;

    try {
      isLoadingPartnersRef.current = true;
      const partners = await messageService.getConversationPartners();
      setConversationPartners(Array.isArray(partners) ? partners : []);
      hasLoadedPartnersRef.current = true;
    } catch (err) {
      console.error('loadConversationPartners error:', err);
      setConversationPartners([]);
    } finally {
      isLoadingPartnersRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user && !isLoadingPartnersRef.current && conversationPartners.length === 0) {
      loadConversationPartners().catch(() => {});
    }
  }, [isAuthenticated, user, conversationPartners.length, loadConversationPartners]);

  // When new emails show up in messages, fetch partner profiles and add them
  useEffect(() => {
    if (!connected || messages.length === 0) return;

    const currentUserEmail = getUser()?.email;
    const partnersSet = new Set();

    messages.forEach((msg) => {
      if (msg.senderEmail && msg.senderEmail !== currentUserEmail) partnersSet.add(msg.senderEmail);
      if (msg.receiverEmail && msg.receiverEmail !== currentUserEmail) partnersSet.add(msg.receiverEmail);
    });

    const currentEmails = new Set(conversationPartners.map((p) => p.email));
    const newEmails = Array.from(partnersSet).filter((email) => !currentEmails.has(email));

    if (newEmails.length === 0) return;

    Promise.all(newEmails.map((email) => profileService.searchUserByEmail(email).catch(() => null)))
      .then((results) => results.filter(Boolean))
      .then((valid) => {
        if (valid.length > 0) setConversationPartners((prev) => [...valid, ...prev]);
      });
  }, [messages, connected, conversationPartners]);

  const value = {
    messages,
    connected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendPrivateMessage,
    loadChatHistory,
    conversationPartners,
    loadConversationPartners,
    unreadCounts,
    clearUnread,
  };

  return <MessageContext.Provider value={value}>{children}</MessageContext.Provider>;
};
