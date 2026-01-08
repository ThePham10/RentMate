package com.rentmate.modules.communication.internal.config;

import com.rentmate.core.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;

import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketHandshakeAuthInterceptor implements HandshakeInterceptor {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserDetailsService userDetailsService;

    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response,
                                   WebSocketHandler wsHandler, Map<String, Object> attributes) throws Exception {
        String path = request.getURI().getPath();
         if (path.equals("/ws/info") || path.endsWith("/ws/info")) {
        return true;
    }
        String query = request.getURI().getQuery();
        String token = null;
        
        if (query != null) {
            String[] params = query.split("&");
            for (String param : params) {
                if (param.startsWith("token=")) {
                    token = param.substring(6);
                    break;
                }
            }
        }
        
        if (token == null) {
            String authHeader = request.getHeaders().getFirst("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                token = authHeader.substring(7);
            }
        }
        
        if (token == null) {
            attributes.put("authenticated", false);
            return true;
        }
        
        try {
            token = java.net.URLDecoder.decode(token, "UTF-8");
            
            if (!jwtTokenProvider.validateToken(token)) {
                attributes.put("authenticated", false);
                return true;
            }
            
            String email = jwtTokenProvider.getUsernameFromToken(token);
            if (email == null) {
                attributes.put("authenticated", false);
                return true;
            }
            
            UserDetails userDetails = userDetailsService.loadUserByUsername(email);
            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    userDetails, null, userDetails.getAuthorities());
            
            attributes.put("user", authentication);
            attributes.put("authenticated", true);
            SecurityContextHolder.getContext().setAuthentication(authentication);
            
            log.info("WebSocket handshake: Authenticated user {}", email);
            return true;
        } catch (Exception e) {
            log.warn("WebSocket handshake: Authentication failed, will authenticate at STOMP CONNECT level", e);
            attributes.put("authenticated", false);
            return true;
        }
    }

    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response,
                                WebSocketHandler wsHandler, Exception exception) {
        if (exception != null) {
            log.error("WebSocket handshake failed", exception);
        }
    }
}

