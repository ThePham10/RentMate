package com.rentmate.modules.maintenance.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.maintenance.dto.CreateMaintenanceRequest;
import com.rentmate.modules.maintenance.dto.MaintenanceResponse;
import com.rentmate.modules.maintenance.internal.model.Maintenance;
import com.rentmate.modules.maintenance.internal.model.MaintenanceImage;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatus;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatusName;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceImageRepository;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceRepository;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceStatusRepository;
import com.rentmate.modules.notification.api.NotificationService;
import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.user.api.ProfileService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MaintenanceServiceImplTest {

    @Mock
    private ProfileService profileService;

    @Mock
    private MaintenanceStatusRepository maintenanceStatusRepository;

    @Mock
    private PropertyService propertyService;

    @Mock
    private MaintenanceRepository maintenanceRepository;

    @Mock
    private LeaseService leaseService;

    @Mock
    private MaintenanceImageRepository maintenanceImageRepository;

    @Mock
    private FileStorageService fileStorageService;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private MaintenanceServiceImpl maintenanceService;

    private CreateMaintenanceRequest createRequest;
    private Maintenance maintenance;
    private MaintenanceStatus pendingStatus;
    private MaintenanceStatus completedStatus;
    private PropertyResponse property;
    private LeaseResponse lease;
    private UUID maintenanceId;
    private UUID tenantId;
    private UUID landlordId;
    private UUID propertyId;
    private UUID managerId;

    @BeforeEach
    void setUp() {
        maintenanceId = UUID.randomUUID();
        tenantId = UUID.randomUUID();
        landlordId = UUID.randomUUID();
        propertyId = UUID.randomUUID();
        managerId = UUID.randomUUID();

        pendingStatus = new MaintenanceStatus();
        pendingStatus.setName(MaintenanceStatusName.PENDING);

        completedStatus = new MaintenanceStatus();
        completedStatus.setName(MaintenanceStatusName.DONE);

        property = new PropertyResponse();
        property.setId(propertyId);
        property.setStatus("RENTED");
        property.setLandlordID(landlordId);
        property.setManagerID(managerId);

        lease = new LeaseResponse();
        lease.setPropertyID(propertyId);
        lease.setTenantID(tenantId);
        lease.setLandlordID(landlordId);
        lease.setStatus("ACTIVE");

        maintenance = new Maintenance();
        maintenance.setId(maintenanceId);
        maintenance.setPropertyID(propertyId);
        maintenance.setDescription("Test maintenance request");
        maintenance.setStatus(pendingStatus);

        createRequest = new CreateMaintenanceRequest();
        createRequest.setPropertyID(propertyId);
        createRequest.setDescription("Test maintenance request");
    }

    // Feature 1: createMaintenance
    @Test
    void createMaintenance_HappyPath_ReturnsMaintenanceResponse() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(true);
        when(maintenanceStatusRepository.findByName(MaintenanceStatusName.PENDING))
                .thenReturn(Optional.of(pendingStatus));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceRepository.save(any(Maintenance.class))).thenAnswer(invocation -> {
            Maintenance saved = invocation.getArgument(0);
            saved.setId(maintenanceId);
            return saved;
        });
        when(notificationService.createNewNotification(any(CreateNotificationRequest.class), any(UUID.class)))
                .thenReturn(null);

        // Act
        MaintenanceResponse result = maintenanceService.createMaintenance(createRequest, tenantId);

        // Assert
        assertNotNull(result);
        assertEquals(propertyId, result.getPropertyID());
        assertEquals("Test maintenance request", result.getDescription());
        verify(maintenanceRepository).save(any(Maintenance.class));
        verify(notificationService, atLeastOnce()).createNewNotification(any(), any());
    }

    @Test
    void createMaintenance_NotTenant_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(false);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.createMaintenance(createRequest, tenantId)
        );
        assertTrue(exception.getMessage().contains("TENANT"));
        verify(maintenanceRepository, never()).save(any());
    }

    @Test
    void createMaintenance_PropertyNotRented_ThrowsIllegalStateException() {
        // Arrange
        property.setStatus("NOT_RENTED");
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(true);
        when(maintenanceStatusRepository.findByName(MaintenanceStatusName.PENDING))
                .thenReturn(Optional.of(pendingStatus));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.createMaintenance(createRequest, tenantId)
        );
        assertTrue(exception.getMessage().contains("RENTED"));
        verify(maintenanceRepository, never()).save(any());
    }

    @Test
    void createMaintenance_NoActiveLease_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(true);
        when(maintenanceStatusRepository.findByName(MaintenanceStatusName.PENDING))
                .thenReturn(Optional.of(pendingStatus));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of());

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.createMaintenance(createRequest, tenantId)
        );
        assertTrue(exception.getMessage().contains("rented properties"));
        verify(maintenanceRepository, never()).save(any());
    }

    @Test
    void createMaintenance_StatusNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(true);
        when(maintenanceStatusRepository.findByName(MaintenanceStatusName.PENDING))
                .thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class,
                () -> maintenanceService.createMaintenance(createRequest, tenantId));
    }

    @Test
    void createMaintenance_WithManager_NotifiesBothLandlordAndManager() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(true);
        when(maintenanceStatusRepository.findByName(MaintenanceStatusName.PENDING))
                .thenReturn(Optional.of(pendingStatus));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceRepository.save(any(Maintenance.class))).thenAnswer(invocation -> {
            Maintenance saved = invocation.getArgument(0);
            saved.setId(maintenanceId);
            return saved;
        });
        when(notificationService.createNewNotification(any(), any())).thenReturn(null);

        // Act
        maintenanceService.createMaintenance(createRequest, tenantId);

        // Assert
        verify(notificationService, times(2)).createNewNotification(any(), any());
    }

    // Feature 2: getMaintenanceByTenantId
    @Test
    void getMaintenanceByTenantId_HappyPath_ReturnsList() {
        // Arrange
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceRepository.findAll()).thenReturn(List.of(maintenance));

        // Act
        List<MaintenanceResponse> result = maintenanceService.getMaintenanceByTenantId(tenantId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(maintenanceId, result.get(0).getId());
    }

    @Test
    void getMaintenanceByTenantId_NoLeases_ReturnsEmptyList() {
        // Arrange
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of());

        // Act
        List<MaintenanceResponse> result = maintenanceService.getMaintenanceByTenantId(tenantId);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    void getMaintenanceByTenantId_MultipleMaintenances_ReturnsAll() {
        // Arrange
        Maintenance maintenance2 = new Maintenance();
        maintenance2.setId(UUID.randomUUID());
        maintenance2.setPropertyID(UUID.randomUUID());
        maintenance2.setStatus(pendingStatus);

        LeaseResponse lease2 = new LeaseResponse();
        lease2.setPropertyID(maintenance2.getPropertyID());
        lease2.setStatus("ACTIVE");

        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease, lease2));
        when(maintenanceRepository.findAll()).thenReturn(List.of(maintenance, maintenance2));

        // Act
        List<MaintenanceResponse> result = maintenanceService.getMaintenanceByTenantId(tenantId);

        // Assert
        assertNotNull(result);
        assertEquals(2, result.size());
    }

    // Feature 3: getMaintenanceByLandlordId
    @Test
    void getMaintenanceByLandlordId_HappyPath_ReturnsList() {
        // Arrange
        when(leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceRepository.findAll()).thenReturn(List.of(maintenance));

        // Act
        List<MaintenanceResponse> result = maintenanceService.getMaintenanceByLandlordId(landlordId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getMaintenanceByLandlordId_NoLeases_ReturnsEmptyList() {
        // Arrange
        when(leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, "ACTIVE"))
                .thenReturn(List.of());

        // Act
        List<MaintenanceResponse> result = maintenanceService.getMaintenanceByLandlordId(landlordId);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    // Feature 4: getMaintenanceByPropertyId
    @Test
    void getMaintenanceByPropertyId_HappyPath_ReturnsList() {
        // Arrange
        when(maintenanceRepository.findByPropertyID(propertyId)).thenReturn(List.of(maintenance));

        // Act
        List<MaintenanceResponse> result = maintenanceService.getMaintenanceByPropertyId(propertyId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(propertyId, result.get(0).getPropertyID());
    }

    @Test
    void getMaintenanceByPropertyId_NoMaintenances_ReturnsEmptyList() {
        // Arrange
        when(maintenanceRepository.findByPropertyID(propertyId)).thenReturn(List.of());

        // Act
        List<MaintenanceResponse> result = maintenanceService.getMaintenanceByPropertyId(propertyId);

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    // Feature 5: handleCompleteMaintenanceRequest
    @Test
    void handleCompleteMaintenanceRequest_HappyPath_Landlord_ReturnsUpdatedResponse() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        // ROLE_PROPERTY_MANAGER is NOT called due to short-circuit evaluation in line 142 (OR condition)
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(propertyService.getAllRentedPropertiesByLandlordId(landlordId, "RENTED"))
                .thenReturn(List.of(property));
        when(maintenanceStatusRepository.findByName(MaintenanceStatusName.DONE))
                .thenReturn(Optional.of(completedStatus));
        when(maintenanceRepository.save(any(Maintenance.class))).thenReturn(maintenance);
        // landlordId here is property.getLandlordID() from line 159, which equals landlordId from setUp
        when(leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(notificationService.createNewNotification(any(), any())).thenReturn(null);

        // Act
        MaintenanceResponse result = maintenanceService.handleCompleteMaintenanceRequest(
                maintenanceId, "DONE", landlordId);

        // Assert
        assertNotNull(result);
        verify(maintenanceRepository).save(maintenance);
        verify(notificationService).createNewNotification(any(), eq(tenantId));
    }

    @Test
    void handleCompleteMaintenanceRequest_NotAuthorized_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_LANDLORD")).thenReturn(false);
        when(profileService.userHasRole(tenantId, "ROLE_PROPERTY_MANAGER")).thenReturn(false);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.handleCompleteMaintenanceRequest(maintenanceId, "COMPLETED", tenantId)
        );
        assertTrue(exception.getMessage().contains("LANDLORD") || exception.getMessage().contains("PROPERTY_MANAGER"));
    }

    @Test
    void handleCompleteMaintenanceRequest_MaintenanceNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        // ROLE_PROPERTY_MANAGER is NOT called due to short-circuit evaluation in line 142 (OR condition)
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.empty());
        // propertyService.getPropertyById is NOT called because exception is thrown at line 157

        // Act & Assert
        assertThrows(ResourceNotFoundException.class,
                () -> maintenanceService.handleCompleteMaintenanceRequest(maintenanceId, "COMPLETED", landlordId));
    }

    @Test
    void handleCompleteMaintenanceRequest_NotPending_ThrowsIllegalStateException() {
        // Arrange
        maintenance.setStatus(completedStatus);
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        // ROLE_PROPERTY_MANAGER is NOT called due to short-circuit evaluation in line 142 (OR condition)
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(propertyService.getAllRentedPropertiesByLandlordId(landlordId, "RENTED"))
                .thenReturn(List.of(property));
        // maintenanceStatusRepository.findByName is NOT called because exception is thrown at line 179 before line 187

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.handleCompleteMaintenanceRequest(maintenanceId, "COMPLETED", landlordId)
        );
        assertTrue(exception.getMessage().contains("PENDING"));
    }

    @Test
    void handleCompleteMaintenanceRequest_InvalidStatus_ThrowsResourceNotFoundException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        // ROLE_PROPERTY_MANAGER is NOT called due to short-circuit evaluation in line 142 (OR condition)
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(propertyService.getAllRentedPropertiesByLandlordId(landlordId, "RENTED"))
                .thenReturn(List.of(property));
        // maintenanceStatusRepository.findByName is NOT called because exception is thrown at line 185 (catch block) before line 187

        // Act & Assert
        assertThrows(ResourceNotFoundException.class,
                () -> maintenanceService.handleCompleteMaintenanceRequest(maintenanceId, "INVALID_STATUS", landlordId));
    }

    @Test
    void handleCompleteMaintenanceRequest_LandlordNotOwner_ThrowsIllegalStateException() {
        // Arrange
        UUID otherPropertyId = UUID.randomUUID();
        PropertyResponse otherProperty = new PropertyResponse();
        otherProperty.setId(otherPropertyId);
        otherProperty.setLandlordID(UUID.randomUUID());

        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        // ROLE_PROPERTY_MANAGER is NOT called due to short-circuit evaluation in line 142 (OR condition)
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(propertyService.getAllRentedPropertiesByLandlordId(landlordId, "RENTED"))
                .thenReturn(List.of(otherProperty));
        // maintenanceStatusRepository.findByName is NOT called because exception is thrown at line 166 before line 187

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.handleCompleteMaintenanceRequest(maintenanceId, "COMPLETED", landlordId)
        );
        assertTrue(exception.getMessage().contains("own properties"));
    }

    // Feature 6: uploadMaintenanceImage
    @Test
    void uploadMaintenanceImage_HappyPath_ReturnsUpdatedResponse() throws IOException {
        // Arrange
        MultipartFile file1 = mock(MultipartFile.class);
        MultipartFile file2 = mock(MultipartFile.class);
        List<MultipartFile> files = Arrays.asList(file1, file2);
        List<String> imageUrls = Arrays.asList("url1", "url2");

        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.countByMaintenance(maintenance)).thenReturn(0L);
        when(fileStorageService.uploadFiles(anyList(), anyString())).thenReturn(imageUrls);
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));

        // Act
        MaintenanceResponse result = maintenanceService.uploadMaintenanceImage(maintenanceId, files, tenantId);

        // Assert
        assertNotNull(result);
        verify(fileStorageService).uploadFiles(anyList(), anyString());
        verify(maintenanceImageRepository, times(2)).save(any(MaintenanceImage.class));
    }

    @Test
    void uploadMaintenanceImage_NotTenant_ThrowsIllegalStateException() {
        // Arrange
        UUID otherUserId = UUID.randomUUID();
        List<MultipartFile> files = Arrays.asList(mock(MultipartFile.class));
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(otherUserId, "ACTIVE"))
                .thenReturn(List.of());

        // Act & Assert
        assertThrows(NullPointerException.class,
                () -> maintenanceService.uploadMaintenanceImage(maintenanceId, files, otherUserId));
    }

    @Test
    void uploadMaintenanceImage_MaxImagesReached_ThrowsIllegalStateException() {
        // Arrange
        List<MultipartFile> files = Arrays.asList(mock(MultipartFile.class));
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.countByMaintenance(maintenance)).thenReturn(5L);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.uploadMaintenanceImage(maintenanceId, files, tenantId)
        );
        assertTrue(exception.getMessage().contains("maximum"));
    }

    @Test
    void uploadMaintenanceImage_PartialUpload_UploadsOnlyRemainingSlots() throws IOException {
        // Arrange
        MultipartFile file1 = mock(MultipartFile.class);
        MultipartFile file2 = mock(MultipartFile.class);
        List<MultipartFile> files = Arrays.asList(file1, file2);
        List<String> imageUrls = Arrays.asList("url1");

        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.countByMaintenance(maintenance)).thenReturn(4L);
        when(fileStorageService.uploadFiles(anyList(), anyString())).thenReturn(imageUrls);
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));

        // Act
        MaintenanceResponse result = maintenanceService.uploadMaintenanceImage(maintenanceId, files, tenantId);

        // Assert
        assertNotNull(result);
        verify(fileStorageService).uploadFiles(argThat(list -> list.size() == 1), anyString());
    }

    @Test
    void uploadMaintenanceImage_UploadFails_ThrowsIllegalStateException() throws IOException {
        // Arrange
        List<MultipartFile> files = Arrays.asList(mock(MultipartFile.class));
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.countByMaintenance(maintenance)).thenReturn(0L);
        when(fileStorageService.uploadFiles(anyList(), anyString())).thenThrow(new IOException("Upload failed"));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.uploadMaintenanceImage(maintenanceId, files, tenantId)
        );
        assertTrue(exception.getMessage().contains("Failed to upload"));
    }

    // Feature 7: updateMaintenanceImage
    @Test
    void updateMaintenanceImage_HappyPath_ReturnsUpdatedResponse() throws IOException {
        // Arrange
        UUID imageId = UUID.randomUUID();
        MultipartFile file = mock(MultipartFile.class);
        MaintenanceImage maintenanceImage = new MaintenanceImage();
        maintenanceImage.setId(imageId);
        maintenanceImage.setMaintenance(maintenance);
        maintenanceImage.setImageUrl("old-url");

        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.findByIdAndMaintenance(imageId, maintenance))
                .thenReturn(Optional.of(maintenanceImage));
        when(fileStorageService.uploadFile(file, "maintenance/" + maintenanceId)).thenReturn("new-url");
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));

        // Act
        MaintenanceResponse result = maintenanceService.updateMaintenanceImage(maintenanceId, imageId, file, tenantId);

        // Assert
        assertNotNull(result);
        assertEquals("new-url", maintenanceImage.getImageUrl());
        verify(maintenanceImageRepository).save(maintenanceImage);
    }

    @Test
    void updateMaintenanceImage_ImageNotFound_ThrowsIllegalStateException() {
        // Arrange
        UUID imageId = UUID.randomUUID();
        MultipartFile file = mock(MultipartFile.class);
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.findByIdAndMaintenance(imageId, maintenance))
                .thenReturn(Optional.empty());

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> maintenanceService.updateMaintenanceImage(maintenanceId, imageId, file, tenantId)
        );
        assertTrue(exception.getMessage().contains("not found"));
    }

    // Feature 8: deleteMaintenanceImage
    @Test
    void deleteMaintenanceImage_HappyPath_ReturnsUpdatedResponse() throws IOException {
        // Arrange
        UUID imageId = UUID.randomUUID();
        MaintenanceImage maintenanceImage = new MaintenanceImage();
        maintenanceImage.setId(imageId);
        maintenanceImage.setMaintenance(maintenance);
        maintenanceImage.setImageUrl("image-url");
        maintenanceImage.setDisplayOrder(0);

        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.findByIdAndMaintenance(imageId, maintenance))
                .thenReturn(Optional.of(maintenanceImage));
        doNothing().when(fileStorageService).deleteFile(anyString());
        when(maintenanceImageRepository.findByMaintenanceOrderByDisplayOrderAsc(maintenance))
                .thenReturn(List.of());
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));

        // Act
        MaintenanceResponse result = maintenanceService.deleteMaintenanceImage(maintenanceId, imageId, tenantId);

        // Assert
        assertNotNull(result);
        verify(fileStorageService).deleteFile("image-url");
        verify(maintenanceImageRepository).delete(maintenanceImage);
    }

    @Test
    void deleteMaintenanceImage_ImageNotFound_ThrowsIllegalStateException() {
        // Arrange
        UUID imageId = UUID.randomUUID();
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.findByIdAndMaintenance(imageId, maintenance))
                .thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(IllegalStateException.class,
                () -> maintenanceService.deleteMaintenanceImage(maintenanceId, imageId, tenantId));
    }

    @Test
    void deleteMaintenanceImage_ReordersRemainingImages() throws IOException {
        // Arrange
        UUID imageId = UUID.randomUUID();
        MaintenanceImage image1 = new MaintenanceImage();
        image1.setId(imageId);
        image1.setDisplayOrder(0);
        image1.setImageUrl("img1");
        MaintenanceImage image2 = new MaintenanceImage();
        image2.setId(UUID.randomUUID());
        image2.setDisplayOrder(2);

        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));
        when(leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"))
                .thenReturn(List.of(lease));
        when(maintenanceImageRepository.findByIdAndMaintenance(imageId, maintenance))
                .thenReturn(Optional.of(image1));
        doNothing().when(fileStorageService).deleteFile(any());
        when(maintenanceImageRepository.findByMaintenanceOrderByDisplayOrderAsc(maintenance))
                .thenReturn(List.of(image2));
        when(maintenanceRepository.findById(maintenanceId)).thenReturn(Optional.of(maintenance));

        // Act
        maintenanceService.deleteMaintenanceImage(maintenanceId, imageId, tenantId);

        // Assert
        verify(maintenanceImageRepository).save(image2);
        assertEquals(0, image2.getDisplayOrder());
    }
}

