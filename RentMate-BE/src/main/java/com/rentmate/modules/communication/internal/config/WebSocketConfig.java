package com.rentmate.modules.communication.internal.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.config.ChannelRegistration;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final WebSocketAuthenticator webSocketAuthenticator;
    // private final WebSocketHandshakeAuthInterceptor handshakeAuthInterceptor; // 1. Bỏ cái này đi

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // 2. Dùng SimpleBroker (RAM) để test trước. Khi nào chạy ngon mới bật lại RabbitMQ sau.
        registry.enableSimpleBroker("/topic", "/queue");

        /* Code cũ (RabbitMQ) tạm thời tắt để debug:
        registry.enableStompBrokerRelay("/topic", "/queue")
                .setRelayHost("cougar.rmq.cloudamqp.com")
                .setRelayPort(61613)
                .setClientLogin("xppxdbpr")
                .setClientPasscode("lwUANQl213wdh-ZkG09xTG-U8nmgqdbV")
                .setSystemLogin("xppxdbpr")
                .setSystemPasscode("lwUANQl213wdh-ZkG09xTG-U8nmgqdbV")
                .setVirtualHost("xppxdbpr");
        */

        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                // 3. Cho phép tất cả nguồn (Fix lỗi CORS triệt để)
                .setAllowedOriginPatterns("*") 
                // 4. Tuyệt đối KHÔNG addInterceptors(handshakeAuthInterceptor) ở đây
                .withSockJS()
                // 5. Thêm dòng này để fix lỗi "đòi tải file iframe.html" trên điện thoại
                .setClientLibraryUrl("https://cdnjs.cloudflare.com/ajax/libs/sockjs-client/1.6.1/sockjs.min.js"); 
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.taskExecutor().corePoolSize(4);
        registration.taskExecutor().maxPoolSize(8);
        registration.taskExecutor().keepAliveSeconds(60);
        // Authenticate ở đây là chuẩn nhất (khi đã kết nối STOMP)
        registration.interceptors(webSocketAuthenticator);
    }
}