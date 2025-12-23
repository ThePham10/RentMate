package com.rentmate.modules.notification.api;

import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
import com.rentmate.modules.notification.api.dto.NotificationResponse;
import com.rentmate.modules.notification.api.dto.UpdateNotificationStatusRequest;
import com.rentmate.modules.notification.internal.model.NotificationStatusName;

import java.util.List;
import java.util.UUID;

public interface NotificationService {
    NotificationResponse createNewNotification(CreateNotificationRequest createNotificationRequest, UUID receiver_id);
    List<NotificationResponse> getAllNotificationsByReceiverID (UUID receiver_id);
    NotificationResponse updateNotificationStatus(UUID notification_id, UpdateNotificationStatusRequest updateRequest);
}
