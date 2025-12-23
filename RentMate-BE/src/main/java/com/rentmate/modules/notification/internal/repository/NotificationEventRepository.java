package com.rentmate.modules.notification.internal.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.rentmate.modules.notification.internal.model.NotificationEvent;
import com.rentmate.modules.notification.internal.model.NotificationEventName;

public interface NotificationEventRepository extends JpaRepository<NotificationEvent, Integer> {
    Optional<NotificationEvent> findByName(NotificationEventName name);
}
