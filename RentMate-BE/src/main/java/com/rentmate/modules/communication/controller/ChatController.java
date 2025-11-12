package com.rentmate.modules.communication.controller;

import com.rentmate.modules.communication.api.dto.ChatMessage;
import com.rentmate.modules.communication.api.dto.PrivateChatMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import java.util.Map;
import org.springframework.security.core.Authentication;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
//    private final ChatService chatService;

    @MessageMapping("/chat.sendMessage")
    public void sendMessage(@Payload ChatMessage chatMessage) {
        messagingTemplate.convertAndSend("/topic/public", chatMessage);
    }

    @MessageMapping("/chat.sendPrivateMessage")
    public void sendPrivateMessage(@Payload PrivateChatMessage chatMessage,
                                   Authentication authentication) {

        String senderEmail = authentication.getName();

        String receiverEmail = chatMessage.getReceiverEmail();

        messagingTemplate.convertAndSendToUser(
                receiverEmail,
                "/queue/private",
                chatMessage
        );
    }

    @MessageMapping("/chat.addUser")
    public void addUser(@Payload Map<String, String> user,
                        SimpMessageHeaderAccessor headerAccessor) {
        headerAccessor.getSessionAttributes().put("username", user.get("username"));

        messagingTemplate.convertAndSend("/topic/public",
                Map.of("message", user.get("username") + " joined!"));
    }
}
