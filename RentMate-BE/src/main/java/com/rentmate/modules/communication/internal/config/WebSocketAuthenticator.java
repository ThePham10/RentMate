package com.rentmate.modules.communication.internal.config;

import com.rentmate.core.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;

import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketAuthenticator implements ChannelInterceptor {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserDetailsService userDetailsService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            Map<String, Object> sessionAttributes = accessor.getSessionAttributes();
            if (sessionAttributes != null) {
                Object authenticated = sessionAttributes.get("authenticated");
                if (authenticated instanceof Boolean && (Boolean) authenticated) {
                    Object userObj = sessionAttributes.get("user");
                    if (userObj instanceof UsernamePasswordAuthenticationToken) {
                        UsernamePasswordAuthenticationToken auth = (UsernamePasswordAuthenticationToken) userObj;
                        SecurityContextHolder.getContext().setAuthentication(auth);
                        accessor.setUser(auth);
                        return message;
                    }
                }
            }
            
            try {
                String authHeader = accessor.getFirstNativeHeader("Authorization");
                
                if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                    log.error("WebSocket CONNECT: Missing Bearer Token");
                    throw new SecurityException("Missing Bearer Token");
                }

                String jwt = authHeader.substring(7);
                
                if (!jwtTokenProvider.validateToken(jwt)) {
                    log.error("WebSocket CONNECT: Invalid or expired token");
                    throw new SecurityException("Invalid or expired token");
                }
                
                String email = jwtTokenProvider.getUsernameFromToken(jwt);
                if (email == null) {
                    log.error("WebSocket CONNECT: Could not extract email from token");
                    throw new SecurityException("Invalid token - no email found");
                }

                UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(authentication); 
                
                accessor.setUser(authentication);
                log.info("WebSocket: Successfully authorized user {}", email);
            } catch (SecurityException e) {
                log.error("WebSocket: Authentication failed - {}", e.getMessage());
                throw e;
            } catch (Exception e) {
                log.error("WebSocket: Authentication failed - {}", e.getMessage(), e);
                throw new SecurityException("Authentication failed: " + e.getMessage(), e);
            }
        }
        return message;
    }
}
