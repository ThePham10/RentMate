package com.rentmate.modules.notification;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.any;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
import com.rentmate.modules.notification.api.dto.NotificationResponse;
import com.rentmate.modules.notification.internal.repository.NotificationEventRepository;
import com.rentmate.modules.notification.internal.repository.NotificationRepository;
import com.rentmate.modules.notification.internal.service.NotificationServiceImpl;
import com.rentmate.modules.notification.internal.model.Notification;
import com.rentmate.modules.notification.internal.model.NotificationEvent;
import com.rentmate.modules.notification.internal.model.NotificationEventName;
import com.rentmate.modules.notification.internal.model.NotificationStatusName;

import java.util.Optional;
import java.util.UUID;

@ExtendWith(MockitoExtension.class)
public class NotificationImplTest {

    @Mock
    private NotificationRepository notificationRepository;

    @Mock
    private NotificationEventRepository notificationEventRepository;

    @InjectMocks
    private NotificationServiceImpl notificationService;

    private CreateNotificationRequest createRequest;
    private NotificationEvent event;
    private UUID receiverId;
    private String description;

    @BeforeEach
    void setUp() {
        // Setup test event
        event = new NotificationEvent();
        event.setId(1);
        event.setName(NotificationEventName.LEASE_ACTIVE);

        receiverId = UUID.randomUUID();
        description = "New Notification";

        // Setup create request
        createRequest = new CreateNotificationRequest();
        createRequest.setDescription(description);
        createRequest.setEvent("LEASE_ACTIVE");
    }

    @Test
    void createNotification_HappyPath_ReturnsNotificationResponse() {
        // Arrange - Mock the event repository to return the event
        when(notificationEventRepository.findByName(NotificationEventName.LEASE_ACTIVE))
                .thenReturn(Optional.of(event));

        // Mock the notification repository save to return a notification with all
        // fields
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> {
            Notification savedNotification = invocation.getArgument(0);
            savedNotification.setId(UUID.randomUUID()); // Simulate DB-generated ID
            return savedNotification;
        });

        // Act
        NotificationResponse result = notificationService.createNewNotification(createRequest, receiverId);

        // Assert
        assertNotNull(result);
        assertEquals(description, result.getDescription());
        assertEquals(receiverId, result.getReceiver_id());
        verify(notificationEventRepository).findByName(NotificationEventName.LEASE_ACTIVE);
        verify(notificationRepository).save(any(Notification.class));
    }

    // @Test
    // void createNotification_EventNotFound_ThrowsResourceNotFoundException() {
    //     // Arrange - Mock the event repository to return empty
    //     when(notificationEventRepository.findByName(NotificationEventName.LEASE_ACTIVE))
    //             .thenReturn(Optional.empty());

    //     // Act & Assert
    //     assertThrows(ResourceNotFoundException.class, () -> {
    //         notificationService.createNewNotification(createRequest, receiverId);
    //     });

    //     verify(notificationEventRepository).findByName(NotificationEventName.LEASE_ACTIVE);
    //     verify(notificationRepository, never()).save(any(Notification.class));
    // }

    // @Test
    // void createNotification_InvalidEventName_ThrowsIllegalArgumentException() {
    //     // Arrange - Create request with invalid event name
    //     CreateNotificationRequest invalidRequest = new CreateNotificationRequest();
    //     invalidRequest.setDescription(description);
    //     invalidRequest.setEvent("INVALID_EVENT");

    //     // Act & Assert
    //     assertThrows(IllegalArgumentException.class, () -> {
    //         notificationService.createNewNotification(invalidRequest, receiverId);
    //     });

    //     verify(notificationEventRepository, never()).findByName(any());
    //     verify(notificationRepository, never()).save(any(Notification.class));
    // }

    @Test
    void createNotification_SetsCorrectStatus_UNREAD() {
        // Arrange
        when(notificationEventRepository.findByName(NotificationEventName.LEASE_ACTIVE))
                .thenReturn(Optional.of(event));

        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> {
            Notification savedNotification = invocation.getArgument(0);
            // Verify the status is set to UNREAD
            assertEquals(NotificationStatusName.UNREAD, savedNotification.getStatus());
            return savedNotification;
        });

        // Act
        notificationService.createNewNotification(createRequest, receiverId);

        // Assert
        verify(notificationRepository).save(any(Notification.class));
    }
}
