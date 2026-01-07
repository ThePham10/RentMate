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
    private final WebSocketHandshakeAuthInterceptor handshakeAuthInterceptor;

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableStompBrokerRelay("/topic", "/queue")
                .setRelayHost("cougar.rmq.cloudamqp.com")
                .setRelayPort(61613)
                .setSystemLogin("xppxdbpr")
                .setSystemPasscode("lwUANQl213wdh-ZkG09xTG-U8nmgqdbV")
                .setClientLogin("xppxdbpr")
                .setClientPasscode("lwUANQl213wdh-ZkG09xTG-U8nmgqdbV")
                .setVirtualHost("xppxdbpr")
                .setSystemHeartbeatSendInterval(5000)
                .setSystemHeartbeatReceiveInterval(5000)
                .setUserDestinationBroadcast("/topic/unresolved-user-destination")
                .setUserRegistryBroadcast("/topic/simp-user-registry");

        registry.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns(
                    "http://127.0.0.1:*",
                    "http://localhost:*",
                    "https://*.amplifyapp.com",
                    "https://api.rentmate.online",
                    "https://rentmate.online",
                    "https://www.rentmate.online" 
                )
                .addInterceptors(handshakeAuthInterceptor)
                .withSockJS();
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.taskExecutor().corePoolSize(4);
        registration.taskExecutor().maxPoolSize(8);
        registration.taskExecutor().keepAliveSeconds(60);
        registration.interceptors(webSocketAuthenticator);
    }
}
