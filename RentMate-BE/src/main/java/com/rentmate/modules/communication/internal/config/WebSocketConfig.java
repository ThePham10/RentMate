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
    // LƯU Ý: Xóa dòng khai báo handshakeAuthInterceptor để tránh lỗi crash server
    
    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Dùng RAM (SimpleBroker) để test trước. RabbitMQ tính sau.
        registry.enableSimpleBroker("/topic", "/queue");
        
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*") // Mở hết để fix lỗi 403 Forbidden
                // .addInterceptors(handshakeAuthInterceptor) // <--- QUAN TRỌNG: Đừng bật cái này
                .withSockJS()
                .setClientLibraryUrl("https://cdnjs.cloudflare.com/ajax/libs/sockjs-client/1.6.1/sockjs.min.js");
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.taskExecutor().corePoolSize(4);
        registration.taskExecutor().maxPoolSize(8);
        registration.taskExecutor().keepAliveSeconds(60);
        registration.interceptors(webSocketAuthenticator); // Xác thực ở đây là đủ
    }
}