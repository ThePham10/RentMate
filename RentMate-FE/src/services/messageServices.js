import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import httpClient from './httpClient';

const WS_URL = 'https://api.rentmate.online/ws';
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

    const rawToken = token.replace(/^bearer\s+/i, '');

    if (subscription) {
      try { subscription.unsubscribe(); } catch {}
      subscription = null;
    }

    if (stompClient) {
      stompClient.deactivate();
    }

    stompClient = new Client({
      // ❗ KHÔNG token trong URL
      webSocketFactory: () => new SockJS(WS_URL),

      // ✅ Token CHỈ ở STOMP CONNECT
      connectHeaders: {
        Authorization: `Bearer ${rawToken}`,
      },

      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,

      onConnect: (frame) => {
        subscription = stompClient.subscribe(
          PRIVATE_QUEUE_DESTINATION,
          (message) => {
            try {
              const body = JSON.parse(message.body);
              onMessage?.(body, message);
            } catch (e) {
              console.error('Parse WS message error', e);
            }
          }
        );

        onConnect?.(frame);
      },

      onStompError: (frame) => {
        console.error('STOMP error:', frame.headers['message']);
        console.error('Details:', frame.body);
        onError?.(frame.headers['message']);
      },

      onWebSocketError: (err) => {
        console.error('WebSocket error:', err);
        onError?.('WebSocket connection failed');
      },
    });

    stompClient.activate();
    return stompClient;
  },

  disconnect: (cb) => {
    if (subscription) {
      try { subscription.unsubscribe(); } catch {}
      subscription = null;
    }

    if (stompClient) {
      stompClient.deactivate().then(() => cb?.());
    }
  },

  sendPrivateMessage: ({ receiverEmail, content }) => {
    if (!stompClient?.connected) {
      throw new Error('STOMP not connected');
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
    const res = await httpClient.get(
      `/api/chat/history/${encodeURIComponent(receiverEmail)}`
    );
    return res.data ?? [];
  },

  getConversationPartners: async () => {
    const res = await httpClient.get('/api/chat/conversations');
    return res.data ?? [];
  },
};

export default messageService;
