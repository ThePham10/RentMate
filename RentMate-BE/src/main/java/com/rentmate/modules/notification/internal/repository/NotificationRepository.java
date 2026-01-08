package com.rentmate.modules.notification.internal.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.rentmate.modules.notification.internal.model.Notification;
import java.util.UUID;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    List<Notification> findByReceiverId(UUID receiver_id);
}
