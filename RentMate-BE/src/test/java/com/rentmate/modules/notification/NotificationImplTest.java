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
import com.rentmate.modules.notification.api.dto.UpdateNotificationStatusRequest;
import com.rentmate.modules.notification.internal.repository.NotificationEventRepository;
import com.rentmate.modules.notification.internal.repository.NotificationRepository;
import com.rentmate.modules.notification.internal.service.NotificationServiceImpl;
import com.rentmate.modules.notification.internal.model.Notification;
import com.rentmate.modules.notification.internal.model.NotificationEvent;
import com.rentmate.modules.notification.internal.model.NotificationEventName;
import com.rentmate.modules.notification.internal.model.NotificationStatusName;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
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

    @Test
    void createNotification_EventNotFound_ThrowsResourceNotFoundException() {
        // Arrange - Mock the event repository to return empty
        when(notificationEventRepository.findByName(NotificationEventName.LEASE_ACTIVE))
                .thenReturn(Optional.empty());

        // Act & Assert
        // Implementation wraps ResourceNotFoundException in IllegalStateException
        IllegalStateException exception = assertThrows(IllegalStateException.class, () -> {
            notificationService.createNewNotification(createRequest, receiverId);
        });
        assertTrue(exception.getMessage().contains("not found in database") || 
                   exception.getCause() instanceof ResourceNotFoundException);

        verify(notificationEventRepository).findByName(NotificationEventName.LEASE_ACTIVE);
        verify(notificationRepository, never()).save(any(Notification.class));
    }

    @Test
    void createNotification_InvalidEventName_ThrowsIllegalArgumentException() {
        // Arrange - Create request with invalid event name
        CreateNotificationRequest invalidRequest = new CreateNotificationRequest();
        invalidRequest.setDescription(description);
        invalidRequest.setEvent("INVALID_EVENT");

        // Act & Assert
        // Implementation wraps IllegalArgumentException in IllegalStateException
        IllegalStateException exception = assertThrows(IllegalStateException.class, () -> {
            notificationService.createNewNotification(invalidRequest, receiverId);
        });
        assertTrue(exception.getMessage().contains("Invalid notification event name") || 
                   exception.getCause() instanceof IllegalArgumentException);

        verify(notificationEventRepository, never()).findByName(any());
        verify(notificationRepository, never()).save(any(Notification.class));
    }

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

    // Feature 2: getAllNotificationsByReceiverID
    @Test
    void getAllNotificationsByReceiverID_HappyPath_ReturnsList() {
        // Arrange
        Notification notification1 = new Notification();
        notification1.setId(UUID.randomUUID());
        notification1.setReceiverId(receiverId);
        notification1.setEvent(event);
        notification1.setDescription("Notification 1");
        notification1.setStatus(NotificationStatusName.UNREAD);

        Notification notification2 = new Notification();
        notification2.setId(UUID.randomUUID());
        notification2.setReceiverId(receiverId);
        notification2.setEvent(event);
        notification2.setDescription("Notification 2");
        notification2.setStatus(NotificationStatusName.READ);

        List<Notification> notifications = Arrays.asList(notification1, notification2);
        when(notificationRepository.findByReceiverId(receiverId)).thenReturn(notifications);

        // Act
        List<NotificationResponse> result = notificationService.getAllNotificationsByReceiverID(receiverId);

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
        verify(notificationRepository).findByReceiverId(receiverId);
    }

    @Test
    void getAllNotificationsByReceiverID_NoNotifications_ReturnsEmptyList() {
        // Arrange
        when(notificationRepository.findByReceiverId(receiverId)).thenReturn(Collections.emptyList());

        // Act
        List<NotificationResponse> result = notificationService.getAllNotificationsByReceiverID(receiverId);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
        verify(notificationRepository).findByReceiverId(receiverId);
    }

    @Test
    void getAllNotificationsByReceiverID_MultipleNotifications_ReturnsAll() {
        // Arrange
        Notification notification1 = new Notification();
        notification1.setId(UUID.randomUUID());
        notification1.setReceiverId(receiverId);
        notification1.setEvent(event);
        notification1.setDescription("Notification 1");
        notification1.setStatus(NotificationStatusName.UNREAD);

        Notification notification2 = new Notification();
        notification2.setId(UUID.randomUUID());
        notification2.setReceiverId(receiverId);
        notification2.setEvent(event);
        notification2.setDescription("Notification 2");
        notification2.setStatus(NotificationStatusName.READ);

        Notification notification3 = new Notification();
        notification3.setId(UUID.randomUUID());
        notification3.setReceiverId(receiverId);
        notification3.setEvent(event);
        notification3.setDescription("Notification 3");
        notification3.setStatus(NotificationStatusName.UNREAD);

        List<Notification> notifications = Arrays.asList(notification1, notification2, notification3);
        when(notificationRepository.findByReceiverId(receiverId)).thenReturn(notifications);

        // Act
        List<NotificationResponse> result = notificationService.getAllNotificationsByReceiverID(receiverId);

        // Assert
        assertNotNull(result);
        assertEquals(3, result.size());
    }

    // Feature 3: updateNotificationStatus
    @Test
    void updateNotificationStatus_HappyPath_ReturnsUpdatedResponse() {
        // Arrange
        UUID notificationId = UUID.randomUUID();
        Notification notification = new Notification();
        notification.setId(notificationId);
        notification.setReceiverId(receiverId);
        notification.setEvent(event);
        notification.setDescription("Test notification");
        notification.setStatus(NotificationStatusName.UNREAD);

        UpdateNotificationStatusRequest updateRequest = new UpdateNotificationStatusRequest();
        updateRequest.setStatus(NotificationStatusName.READ);

        when(notificationRepository.findById(notificationId)).thenReturn(Optional.of(notification));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> {
            Notification saved = invocation.getArgument(0);
            saved.setStatus(updateRequest.getStatus());
            return saved;
        });

        // Act
        NotificationResponse result = notificationService.updateNotificationStatus(notificationId, updateRequest);

        // Assert
        assertNotNull(result);
        assertEquals(NotificationStatusName.READ, result.getStatus());
        verify(notificationRepository).findById(notificationId);
        verify(notificationRepository).save(notification);
    }

    @Test
    void updateNotificationStatus_NotificationNotFound_ThrowsIllegalStateException() {
        // Arrange
        UUID notificationId = UUID.randomUUID();
        UpdateNotificationStatusRequest updateRequest = new UpdateNotificationStatusRequest();
        updateRequest.setStatus(NotificationStatusName.READ);

        when(notificationRepository.findById(notificationId)).thenReturn(Optional.empty());

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> notificationService.updateNotificationStatus(notificationId, updateRequest)
        );
        assertTrue(exception.getMessage().contains("not found"));
        verify(notificationRepository, never()).save(any());
    }

    @Test
    void updateNotificationStatus_StatusChange_UNREADToREAD_UpdatesSuccessfully() {
        // Arrange
        UUID notificationId = UUID.randomUUID();
        Notification notification = new Notification();
        notification.setId(notificationId);
        notification.setStatus(NotificationStatusName.UNREAD);

        UpdateNotificationStatusRequest updateRequest = new UpdateNotificationStatusRequest();
        updateRequest.setStatus(NotificationStatusName.READ);

        when(notificationRepository.findById(notificationId)).thenReturn(Optional.of(notification));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> {
            Notification saved = invocation.getArgument(0);
            return saved;
        });

        // Act
        NotificationResponse result = notificationService.updateNotificationStatus(notificationId, updateRequest);

        // Assert
        assertNotNull(result);
        assertEquals(NotificationStatusName.READ, result.getStatus());
        assertEquals(NotificationStatusName.READ, notification.getStatus());
    }

    @Test
    void updateNotificationStatus_StatusChange_READToUNREAD_UpdatesSuccessfully() {
        // Arrange
        UUID notificationId = UUID.randomUUID();
        Notification notification = new Notification();
        notification.setId(notificationId);
        notification.setStatus(NotificationStatusName.READ);

        UpdateNotificationStatusRequest updateRequest = new UpdateNotificationStatusRequest();
        updateRequest.setStatus(NotificationStatusName.UNREAD);

        when(notificationRepository.findById(notificationId)).thenReturn(Optional.of(notification));
        when(notificationRepository.save(any(Notification.class))).thenAnswer(invocation -> {
            Notification saved = invocation.getArgument(0);
            return saved;
        });

        // Act
        NotificationResponse result = notificationService.updateNotificationStatus(notificationId, updateRequest);

        // Assert
        assertNotNull(result);
        assertEquals(NotificationStatusName.UNREAD, result.getStatus());
        assertEquals(NotificationStatusName.UNREAD, notification.getStatus());
    }
}
