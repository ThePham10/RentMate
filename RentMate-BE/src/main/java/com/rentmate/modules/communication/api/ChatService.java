package com.rentmate.modules.communication.api;

import com.rentmate.modules.communication.api.dto.PrivateChatMessage;
import com.rentmate.modules.user.api.dto.UserApiDto;
import java.util.List;
import java.util.UUID;

public interface ChatService {

    void saveMessage(PrivateChatMessage dto, UUID senderId);

    List<PrivateChatMessage> getChatHistory(UUID user1Id, UUID user2Id);

    List<UserApiDto> getConversationPartners(UUID userId);
}
