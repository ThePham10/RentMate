package com.rentmate.modules.notification.internal.service;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.notification.api.NotificationService;
import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
import com.rentmate.modules.notification.api.dto.NotificationResponse;
import com.rentmate.modules.notification.api.dto.UpdateNotificationStatusRequest;
import com.rentmate.modules.notification.internal.repository.NotificationEventRepository;
import com.rentmate.modules.notification.internal.repository.NotificationRepository;

import lombok.RequiredArgsConstructor;

import com.rentmate.modules.notification.internal.model.Notification;
import com.rentmate.modules.notification.internal.model.NotificationEvent;
import com.rentmate.modules.notification.internal.model.NotificationEventName;
import com.rentmate.modules.notification.internal.model.NotificationStatusName;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {
    private final NotificationRepository notificationRepository;
    private final NotificationEventRepository notificationEventRepository;

    @Override
    public NotificationResponse createNewNotification(CreateNotificationRequest createNotificationRequest,
            UUID receiver_id) {
        // Convert String to NotificationEventName enum
        NotificationEventName eventName = NotificationEventName.valueOf(createNotificationRequest.getEvent());

        NotificationEvent event = notificationEventRepository.findByName(eventName)
                .orElseThrow(
                        () -> new ResourceNotFoundException("Event ", "name", createNotificationRequest.getEvent()));

        Notification newNotification = new Notification();
        newNotification.setEvent(event);
        newNotification.setDescription(createNotificationRequest.getDescription());
        newNotification.setReceiverId(receiver_id);
        newNotification.setStatus(NotificationStatusName.UNREAD);

        Notification savedNotification = notificationRepository.save(newNotification);
        System.out.println("Notification created:" + savedNotification);
        return NotificationResponse.fromNotification(savedNotification);
    }

    @Override
    public List<NotificationResponse> getAllNotificationsByReceiverID(UUID receiver_id) {
        List<Notification> notifications = notificationRepository.findByReceiverId(receiver_id);

        return notifications.stream()
                .map(NotificationResponse::fromNotification)
                .toList();
    }

    @Override
    public NotificationResponse updateNotificationStatus(UUID notification_id,
            UpdateNotificationStatusRequest updateRequest) {
        Notification notification = notificationRepository.findById(notification_id)
                .orElseThrow(() -> new IllegalStateException("Notification with id " + notification_id + " not found"));

        notification.setStatus(updateRequest.getStatus());
        Notification savedNotification = notificationRepository.save(notification);
        return NotificationResponse.fromNotification(savedNotification);
    }
}
