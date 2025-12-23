package com.rentmate.modules.notification.api.dto;

import com.rentmate.modules.notification.internal.model.NotificationEvent;
import com.rentmate.modules.notification.internal.model.NotificationStatusName;

import lombok.Data;

import java.util.UUID;


import com.rentmate.modules.notification.internal.model.Notification;

@Data
public class NotificationResponse {
    private NotificationEvent event;
    private NotificationStatusName status;
    private String description;
    private UUID receiver_id;

    public static NotificationResponse fromNotification (Notification notification) {
        NotificationResponse dto = new NotificationResponse();
        dto.setEvent(notification.getEvent());
        dto.setStatus(notification.getStatus());
        dto.setDescription(notification.getDescription());
        dto.setReceiver_id(notification.getReceiverId());

        return dto;
    }
}
