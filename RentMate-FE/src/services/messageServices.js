import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import httpClient from './httpClient';

const buildWsUrl = (token) => {
  const rawToken = token?.replace(/^bearer\s+/i, '') || '';
  return `https://api.rentmate.online/ws?token=${encodeURIComponent(rawToken)}`;
};

const PRIVATE_QUEUE_DESTINATION = '/user/queue/private';
const SEND_PRIVATE_DESTINATION = '/app/chat.sendPrivateMessage';

let stompClient = null;
let subscription = null;

export const messageService = {
 connect: (token, { onMessage, onConnect, onError } = {}) => {
    if (!token) {
      onError?.('Missing auth token');
      return;
    }

    // Clean up previous connection and subscription
    if (subscription) {
      try {
        subscription.unsubscribe();
      } catch (err) {
        console.error('[messageService] Error unsubscribing during cleanup:', err);
      }
      subscription = null;
    }

    if (stompClient && stompClient.active) {
      stompClient.deactivate();
    }

    stompClient = new Client({
    webSocketFactory: () => new SockJS(buildWsUrl(token)),
      reconnectDelay: 0, // Disable auto-reconnect - we'll handle reconnection manually
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,

      onConnect: (frame) => {
        // Unsubscribe from previous subscription if it exists
        if (subscription) {
          subscription.unsubscribe();
          subscription = null;
        }

        // Subscribe to private messages queue
        subscription = stompClient.subscribe(PRIVATE_QUEUE_DESTINATION, (message) => {
          try {
            const body = JSON.parse(message.body);
            if (onMessage) onMessage(body, message);
          } catch (err) {
            console.error('[messageService] Failed to parse message:', err);
          }
        });

        if (onConnect) onConnect(frame);
      },

      onStompError: (frame) => {
        const errorMessage = frame.headers['message'] || 'STOMP connection error';
        const errorBody = frame.body || '';
        
        // Check for RabbitMQ queue limit error
        if (errorBody.includes('PRECONDITION_FAILED') || errorBody.includes('queue limit')) {
          const detailedError = 'RabbitMQ queue limit reached. Please clean up old queues in RabbitMQ management interface or contact administrator.';
          console.error('[messageService] RabbitMQ queue limit error:', detailedError);
          if (onError) onError(detailedError);
        } else {
          if (onError) onError(errorMessage);
        }
      },

      onWebSocketError: () => {
        if (onError) onError('WebSocket connection error');
      }
    });

    stompClient.activate();
    return stompClient;
  },

  disconnect: (onDisconnected) => {
    // Unsubscribe first to clean up the queue
    if (subscription) {
      try {
        subscription.unsubscribe();
      } catch (err) {
        console.error('[messageService] Error unsubscribing:', err);
      }
      subscription = null;
    }

    if (stompClient) {
      stompClient.deactivate().then(() => {
        if (onDisconnected) onDisconnected();
      });
    }
  },

  sendPrivateMessage: ({ receiverEmail, content }) => {
    if (!stompClient || !stompClient.connected) {
      throw new Error('STOMP client not connected');
    }

    stompClient.publish({
      destination: SEND_PRIVATE_DESTINATION,
      body: JSON.stringify({
        receiverEmail: receiverEmail.trim(),
        content: content.trim(),
      }),
    });
  },

  getChatHistory: async (receiverEmail) => {
    try {
      const response = await httpClient.get(`/api/chat/history/${encodeURIComponent(receiverEmail)}`);
      return response.data || response || [];
    } catch (error) {
      console.error('Get chat history error:', error);
      throw error;
    }
  },

  getConversationPartners: async () => {
    try {
      const response = await httpClient.get('/api/chat/conversations');
      return response.data || response || [];
    } catch (error) {
      console.error('Get conversation partners error:', error);
      throw error;
    }
  },
};

export default messageService;