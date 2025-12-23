package com.rentmate.modules.notification.api.dto;

import jakarta.validation.constraints.NotBlank;

import lombok.Data;

@Data
public class CreateNotificationRequest {
    @NotBlank
    private String event;
    
    @NotBlank
    private String description;
}
