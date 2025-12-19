package com.rentmate.modules.communication.internal.service;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.communication.api.dto.PrivateChatMessage;
import com.rentmate.modules.communication.internal.model.ChatMessage;
import com.rentmate.modules.communication.internal.repository.ChatMessageRepository;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ChatServiceImplTest {

    @Mock
    private ChatMessageRepository chatMessageRepository;

    @Mock
    private ProfileService profileService;

    @InjectMocks
    private ChatServiceImpl chatService;

    private PrivateChatMessage privateChatMessage;
    private ChatMessage chatMessage;
    private UserApiDto senderDto;
    private UserApiDto receiverDto;
    private UUID senderId;
    private UUID receiverId;
    private String receiverEmail;

    @BeforeEach
    void setUp() {
        senderId = UUID.randomUUID();
        receiverId = UUID.randomUUID();
        receiverEmail = "receiver@test.com";

        senderDto = new UserApiDto();
        senderDto.setUserId(senderId);
        senderDto.setEmail("sender@test.com");
        senderDto.setFullName("Sender User");

        receiverDto = new UserApiDto();
        receiverDto.setUserId(receiverId);
        receiverDto.setEmail(receiverEmail);
        receiverDto.setFullName("Receiver User");

        privateChatMessage = new PrivateChatMessage();
        privateChatMessage.setReceiverEmail(receiverEmail);
        privateChatMessage.setContent("Test message");

        chatMessage = new ChatMessage(senderId, receiverId, "Test message");
        chatMessage.setId(UUID.randomUUID());
        chatMessage.setCreatedAt(Instant.now());
    }

    // Feature 1: saveMessage
    @Test
    void saveMessage_HappyPath_SavesMessage() {
        // Arrange
        when(profileService.findUserByEmail(receiverEmail)).thenReturn(Optional.of(receiverDto));
        when(chatMessageRepository.save(any(ChatMessage.class))).thenReturn(chatMessage);

        // Act
        chatService.saveMessage(privateChatMessage, senderId);

        // Assert
        verify(profileService).findUserByEmail(receiverEmail);
        verify(chatMessageRepository).save(any(ChatMessage.class));
    }

    @Test
    void saveMessage_ReceiverNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(profileService.findUserByEmail(receiverEmail)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, 
                () -> chatService.saveMessage(privateChatMessage, senderId));
        verify(chatMessageRepository, never()).save(any());
    }

    // Feature 2: getChatHistory
    @Test
    void getChatHistory_HappyPath_ReturnsChatHistory() {
        // Arrange
        List<ChatMessage> messages = Arrays.asList(chatMessage);
        when(chatMessageRepository.findChatHistory(senderId, receiverId)).thenReturn(messages);
        when(profileService.findUserById(senderId)).thenReturn(Optional.of(senderDto));
        when(profileService.findUserById(receiverId)).thenReturn(Optional.of(receiverDto));

        // Act
        List<PrivateChatMessage> result = chatService.getChatHistory(senderId, receiverId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        verify(chatMessageRepository).findChatHistory(senderId, receiverId);
    }

    @Test
    void getChatHistory_EmptyHistory_ReturnsEmptyList() {
        // Arrange
        when(chatMessageRepository.findChatHistory(senderId, receiverId)).thenReturn(Arrays.asList());

        // Act
        List<PrivateChatMessage> result = chatService.getChatHistory(senderId, receiverId);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    void getChatHistory_SenderNotFound_HandlesGracefully() {
        // Arrange
        List<ChatMessage> messages = Arrays.asList(chatMessage);
        when(chatMessageRepository.findChatHistory(senderId, receiverId)).thenReturn(messages);
        when(profileService.findUserById(senderId)).thenReturn(Optional.empty());
        when(profileService.findUserById(receiverId)).thenReturn(Optional.of(receiverDto));

        // Act
        List<PrivateChatMessage> result = chatService.getChatHistory(senderId, receiverId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        // Should handle null sender gracefully
    }

    @Test
    void getChatHistory_MessageWithoutTimestamp_ReturnsNullCreatedAt() {
        // Arrange
        ChatMessage noTimestampMessage = new ChatMessage(senderId, receiverId, "No timestamp");
        noTimestampMessage.setCreatedAt(null);
        when(chatMessageRepository.findChatHistory(senderId, receiverId)).thenReturn(List.of(noTimestampMessage));
        when(profileService.findUserById(senderId)).thenReturn(Optional.of(senderDto));
        when(profileService.findUserById(receiverId)).thenReturn(Optional.of(receiverDto));

        // Act
        List<PrivateChatMessage> result = chatService.getChatHistory(senderId, receiverId);

        // Assert
        assertEquals(1, result.size());
        assertNull(result.get(0).getCreatedAt());
    }

    // Feature 3: getConversationPartners
    @Test
    void getConversationPartners_HappyPath_ReturnsPartners() {
        // Arrange
        List<UUID> partnerIds = Arrays.asList(receiverId);
        when(chatMessageRepository.findConversationPartnerIds(senderId)).thenReturn(partnerIds);
        when(profileService.findUserById(receiverId)).thenReturn(Optional.of(receiverDto));

        // Act
        List<UserApiDto> result = chatService.getConversationPartners(senderId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(receiverId, result.get(0).getUserId());
        verify(chatMessageRepository).findConversationPartnerIds(senderId);
    }

    @Test
    void getConversationPartners_NoPartners_ReturnsEmptyList() {
        // Arrange
        when(chatMessageRepository.findConversationPartnerIds(senderId)).thenReturn(Arrays.asList());

        // Act
        List<UserApiDto> result = chatService.getConversationPartners(senderId);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    void getConversationPartners_PartnerNotFound_FiltersOut() {
        // Arrange
        UUID nonExistentId = UUID.randomUUID();
        List<UUID> partnerIds = Arrays.asList(receiverId, nonExistentId);
        when(chatMessageRepository.findConversationPartnerIds(senderId)).thenReturn(partnerIds);
        when(profileService.findUserById(receiverId)).thenReturn(Optional.of(receiverDto));
        when(profileService.findUserById(nonExistentId)).thenReturn(Optional.empty());

        // Act
        List<UserApiDto> result = chatService.getConversationPartners(senderId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size()); // Only the existing partner
        assertEquals(receiverId, result.get(0).getUserId());
    }
}

