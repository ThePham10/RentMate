package com.rentmate.modules.notification.api.dto;

import com.rentmate.modules.notification.internal.model.NotificationStatusName;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateNotificationStatusRequest {
    @NotNull
    private NotificationStatusName status;
}
