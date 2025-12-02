import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

const WS_URL = 'http://localhost:9090/ws';
const PRIVATE_QUEUE_DESTINATION = '/user/queue/private';
const SEND_PRIVATE_DESTINATION = '/app/chat.sendPrivateMessage';

export const messageService = {
  connect: (token, { onMessage, onConnect, onError } = {}) => {

    // Debugging------------------------------------------------
    console.log('[chatService.connect] called');
    console.log('[chatService.connect] WS_URL =', WS_URL);
    console.log(
      '[chatService.connect] raw token from context =',
      token
    );

    const socket = new SockJS(WS_URL);

    // Debugging------------------------------------------------
    socket.onopen = () => {
      console.log('[chatService.connect] SockJS onopen');
    };
    socket.onclose = (e) => {
      console.log('[chatService.connect] SockJS onclose', e);
    };
    socket.onerror = (e) => {
      console.error('[chatService.connect] SockJS onerror', e);
    };


    const stompClient = Stomp.over(socket);

    stompClient.debug = (str) => {
      console.log('[STOMP debug]', str);
    };


    // Make sure Authorization header is in the expected format
    let authHeader = token;
    if (authHeader && !authHeader.toLowerCase().startsWith('Bearer ')) {
      authHeader = `Bearer ${authHeader}`;
    }

    const connectHeaders = authHeader ? { Authorization: authHeader } : {};




    // Debugging------------------------------------------------
    console.log('[chatService.connect] connectHeaders =', {
      ...connectHeaders,
      Authorization: connectHeaders.Authorization
        ? connectHeaders.Authorization.slice(0, 25) + '...'
        : null,
    });

    stompClient.connect(
      connectHeaders,
      (frame) => {

        // Debugging------------------------------------------------
        console.log('[chatService.connect] STOMP CONNECTED, frame =', frame);
        try {
          stompClient.subscribe(PRIVATE_QUEUE_DESTINATION, (message) => {


            // Debugging------------------------------------------------
            console.log(
              '[chatService.connect] STOMP MESSAGE from',
              PRIVATE_QUEUE_DESTINATION,
              'raw frame =',
              message
            );

            let body;
            try {
              body = JSON.parse(message.body);
            } catch (err) {
              console.error(
                '[chatService.connect] Failed to parse message.body as JSON',
                err
              );
              body = { raw: message.body };
            }

            if (onMessage) onMessage(body, message);
          });

          // Debugging------------------------------------------------
          console.log(
            '[chatService.connect] subscribed to',
            PRIVATE_QUEUE_DESTINATION
          );

        } catch (subErr) {
          console.error('[chatService.connect] subscribe error', subErr);
        }

        if (onConnect) onConnect(frame);
      },
      (error) => {
        console.error('[chatService.connect] STOMP ERROR callback:', error);
        if (onError) onError(error);
      }
    );

    return stompClient;
  },

  disconnect: (client, onDisconnected) => {

    // Debugging------------------------------------------------
    console.log(
      '[chatService.disconnect] called, client exists =',
      !!client
    );

    if (!client) return;

    try {
      client.disconnect(() => {

        // Debugging------------------------------------------------
        console.log('[chatService.disconnect] STOMP disconnected');

        if (onDisconnected) onDisconnected();
      });
    } catch (err) {
      console.error('[chatService.disconnect] error during disconnect', err);
      if (onDisconnected) onDisconnected();
    }
  },

  sendPrivateMessage: (client, { receiverEmail, content }) => {

    // Debugging------------------------------------------------
    console.log('[chatService.sendPrivateMessage] called with:', {
      hasClient: !!client,
      receiverEmail,
      content,
    });

    if (!client) {
      throw new Error('STOMP client not connected');
    }

    const payload = {
      receiverEmail: receiverEmail.trim(),
      content: content.trim(),
    };

    // Debugging------------------------------------------------
    console.log(
      '[chatService.sendPrivateMessage] sending to',
      SEND_PRIVATE_DESTINATION,
      'payload =',
      payload
    );

    client.send(SEND_PRIVATE_DESTINATION, {}, JSON.stringify(payload));
  },
};

export default messageService;
