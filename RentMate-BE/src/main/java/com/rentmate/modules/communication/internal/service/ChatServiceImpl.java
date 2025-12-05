package com.rentmate.modules.communication.internal.service;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.communication.api.ChatService;
import com.rentmate.modules.communication.api.dto.PrivateChatMessage;
import com.rentmate.modules.communication.internal.model.ChatMessage;
import com.rentmate.modules.communication.internal.repository.ChatMessageRepository;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
class ChatServiceImpl implements ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final ProfileService profileService;

    @Override
    @Transactional
    public void saveMessage(PrivateChatMessage dto, UUID senderId) {
        String receiverEmail = dto.getReceiverEmail();
        UserApiDto receiver = profileService.findUserByEmail(receiverEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", receiverEmail));

        UUID receiverId = receiver.getUserId();
        ChatMessage message = new ChatMessage(
                senderId,
                receiverId,
                dto.getContent()
        );
        chatMessageRepository.save(message);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PrivateChatMessage> getChatHistory(UUID user1Id, UUID user2Id) {
        List<ChatMessage> history = chatMessageRepository.findChatHistory(user1Id, user2Id);

        return history.stream()
                .map(msg -> {
                    UUID senderId = msg.getSenderId();
                    UUID receiverId = msg.getReceiverId();
                    
                    UserApiDto sender = profileService.findUserById(senderId).orElse(null);
                    UserApiDto receiver = profileService.findUserById(receiverId).orElse(null);
                    
                    String senderEmail = sender != null ? sender.getEmail() : null;
                    String receiverEmail = receiver != null ? receiver.getEmail() : null;
                    String createdAt = msg.getCreatedAt() != null 
                            ? java.time.format.DateTimeFormatter.ISO_INSTANT.format(msg.getCreatedAt()) 
                            : null;
                    
                    return new PrivateChatMessage(
                            senderEmail,
                            receiverEmail,
                            msg.getContent(),
                            createdAt
                    );
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserApiDto> getConversationPartners(UUID userId) {
        List<UUID> partnerIds = chatMessageRepository.findConversationPartnerIds(userId);
        
        return partnerIds.stream()
                .map(profileService::findUserById)
                .filter(java.util.Optional::isPresent)
                .map(java.util.Optional::get)
                .collect(Collectors.toList());
    }
}
