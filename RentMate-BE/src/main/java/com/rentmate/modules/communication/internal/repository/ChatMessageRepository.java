package com.rentmate.modules.communication.internal.repository;

import com.rentmate.modules.communication.internal.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {


    @Query("SELECT m FROM ChatMessage m " +
            "WHERE (m.senderId = :user1Id AND m.receiverId = :user2Id) " +
            "   OR (m.senderId = :user2Id AND m.receiverId = :user1Id) " +
            "ORDER BY m.createdAt ASC")
    List<ChatMessage> findChatHistory(
            @Param("user1Id") UUID user1Id,
            @Param("user2Id") UUID user2Id
    );

    @Query("SELECT DISTINCT CASE " +
            "WHEN m.senderId = :userId THEN m.receiverId " +
            "ELSE m.senderId " +
            "END as partnerId " +
            "FROM ChatMessage m " +
            "WHERE m.senderId = :userId OR m.receiverId = :userId")
    List<UUID> findConversationPartnerIds(@Param("userId") UUID userId);
}