package com.rentmate.modules.communication.controller;

import com.rentmate.modules.communication.api.dto.ChatMessage;
import com.rentmate.modules.communication.api.dto.PrivateChatMessage;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;
import java.util.Map;
import org.springframework.security.core.Authentication;
import com.rentmate.modules.communication.api.ChatService;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import com.rentmate.core.exception.ResourceNotFoundException;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
@Tag(name = "Message")
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final ChatService chatService;
    private final ProfileService profileService;

    @MessageMapping("/chat.sendMessage")
    public void sendMessage(@Payload ChatMessage chatMessage) {
        messagingTemplate.convertAndSend("/topic/public", chatMessage);
    }

    @MessageMapping("/chat.sendPrivateMessage")
    public void sendPrivateMessage(@Payload PrivateChatMessage chatMessage,
                                   Authentication authentication) {

        log.info("--- CHAT CONTROLLER: Have received PRIVATE MSG ---");

        String senderEmail = authentication.getName();
        String receiverEmail = chatMessage.getReceiverEmail();

        UserApiDto sender = profileService.findUserByEmail(senderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", senderEmail));
        UUID senderId = sender.getUserId();

        try {
            chatService.saveMessage(chatMessage, senderId);
            log.info("Have saved message from {} to {}", senderEmail, receiverEmail);
        } catch (Exception e) {
            log.error("Error when save message into DB: {}", e.getMessage());
            return;
        }

        PrivateChatMessage messageToSend = new PrivateChatMessage(
                senderEmail,
                receiverEmail,
                chatMessage.getContent(),
                null
        );
        
        messagingTemplate.convertAndSendToUser(
                receiverEmail,
                "/queue/private",
                messageToSend
        );
    }

    @MessageMapping("/chat.addUser")
    public void addUser(@Payload Map<String, String> user,
                        SimpMessageHeaderAccessor headerAccessor) {
        headerAccessor.getSessionAttributes().put("username", user.get("username"));

        messagingTemplate.convertAndSend("/topic/public",
                Map.of("message", user.get("username") + " joined!"));
    }

    @Operation(summary = "Get chat history")
    @GetMapping("/api/chat/history/{receiverEmail}")
    public ResponseEntity<List<PrivateChatMessage>> getChatHistory(
            @PathVariable String receiverEmail,
            Authentication authentication) {

        String senderEmail = authentication.getName();
        UserApiDto user1 = profileService.findUserByEmail(senderEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", senderEmail));

        UserApiDto user2 = profileService.findUserByEmail(receiverEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", receiverEmail));

        List<PrivateChatMessage> history = chatService.getChatHistory(user1.getUserId(), user2.getUserId());

        return ResponseEntity.ok(history);
    }

    @Operation(summary = "Get conversation partners")
    @GetMapping("/api/chat/conversations")
    public ResponseEntity<List<UserApiDto>> getConversationPartners(Authentication authentication) {
        String userEmail = authentication.getName();
        UserApiDto user = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        List<UserApiDto> partners = chatService.getConversationPartners(user.getUserId());
        return ResponseEntity.ok(partners);
    }
}
