package com.rentmate.modules.notification.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;

import com.rentmate.modules.notification.api.NotificationService;
import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
import com.rentmate.modules.notification.api.dto.NotificationResponse;
import com.rentmate.modules.notification.api.dto.UpdateNotificationStatusRequest;

import org.springframework.web.bind.annotation.RequestBody;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import java.util.UUID;
import java.util.List;

@RestController
@RequestMapping("/api/notification")
@RequiredArgsConstructor
@Tag(name = "Notification Management")
@SecurityRequirement(name = "bearerAuth")
public class NotificationController {
    private final NotificationService notificationService;

    @Operation(summary = "Create a new notification")
    @PostMapping("/{receiverId}")
    public ResponseEntity<NotificationResponse> createNotification(
            @Valid @RequestBody CreateNotificationRequest createNotificationRequest, Authentication authentication,
            @PathVariable UUID receiverId) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        NotificationResponse createdNotification = notificationService.createNewNotification(createNotificationRequest,
                receiverId);

        return ResponseEntity.ok(createdNotification);
    }

    @Operation(summary = "Get all notifications related to specific user")
    @GetMapping("/notifications/{receiverId}")
    public ResponseEntity<List<NotificationResponse>> getNotificationByReceiverId(Authentication authentication,
            @PathVariable UUID receiverId) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        List<NotificationResponse> notifications = notificationService.getAllNotificationsByReceiverID(receiverId);

        return ResponseEntity.ok(notifications);
    }

    @Operation(summary = "Update notification status")
    @PutMapping("/{notificationId}")
    public ResponseEntity<NotificationResponse> updateNotification(
        @Parameter(description = "Property ID to update", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
        @PathVariable UUID notificationId, 
        @RequestBody UpdateNotificationStatusRequest updateRequest
    ) {
        NotificationResponse notificationResponse = notificationService.updateNotificationStatus(notificationId, updateRequest);
        return ResponseEntity.ok(notificationResponse);
    }
}
