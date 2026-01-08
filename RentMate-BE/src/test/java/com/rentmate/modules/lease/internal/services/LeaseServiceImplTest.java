package com.rentmate.modules.lease.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.lease.api.dto.LeaseStatusChangeEvent;
import com.rentmate.modules.lease.dto.CreateLeaseRequest;
import com.rentmate.modules.lease.dto.LeasePaymentInfoDTO;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.lease.internal.model.Lease;
import com.rentmate.modules.lease.internal.model.LeaseStatus;
import com.rentmate.modules.lease.internal.model.LeaseStatusName;
import com.rentmate.modules.lease.internal.repository.LeaseRepository;
import com.rentmate.modules.lease.internal.repository.LeaseStatusRepository;
import com.rentmate.modules.notification.api.NotificationService;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.IOException;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LeaseServiceImplTest {

    @Mock
    private LeaseRepository leaseRepository;

    @Mock
    private LeaseStatusRepository leaseStatusRepository;

    @Mock
    private ProfileService profileService;

    @Mock
    private PropertyService propertyService;

    @Mock
    private LeaseAgreementPdfService leaseAgreementPdfService;

    @Mock
    private FileStorageService fileStorageService;

    @Mock
    private LeaseEventProducer leaseEventProducer;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private LeaseServiceImpl leaseService;

    private CreateLeaseRequest createRequest;
    private Lease lease;
    private LeaseStatus inactiveStatus;
    private LeaseStatus activeStatus;
    private UUID leaseId;
    private UUID landlordId;
    private UUID tenantId;
    private UUID propertyId;

    @BeforeEach
    void setUp() {
        leaseId = UUID.randomUUID();
        landlordId = UUID.randomUUID();
        tenantId = UUID.randomUUID();
        propertyId = UUID.randomUUID();

        inactiveStatus = new LeaseStatus();
        inactiveStatus.setName(LeaseStatusName.INACTIVE);

        activeStatus = new LeaseStatus();
        activeStatus.setName(LeaseStatusName.ACTIVE);

        lease = new Lease();
        lease.setId(leaseId);
        lease.setLandlordId(landlordId);
        lease.setTenantId(tenantId);
        lease.setPropertyId(propertyId);
        lease.setStatus(inactiveStatus);
        lease.setStartDate(Instant.now());
        lease.setEndDate(Instant.now().plusSeconds(2592000)); // 30 days
        lease.setAmount(5000000L);

        createRequest = new CreateLeaseRequest();
        createRequest.setLandlordId(landlordId);
        createRequest.setTenantId(tenantId);
        createRequest.setPropertyId(propertyId);
        createRequest.setDescription("Test lease");
        createRequest.setStartDate(Instant.now());
        createRequest.setEndDate(Instant.now().plusSeconds(2592000));
    }

    // Feature 1: createLease
    @Test
    void createLease_HappyPath_ReturnsLeaseResponse() throws IOException {
        // Arrange
        PropertyResponse property = new PropertyResponse();
        property.setType("APARTMENT");
        property.setAddress("123 Test St");

        UserApiDto landlordDto = new UserApiDto();
        landlordDto.setFullName("Test Landlord");
        landlordDto.setEmail("landlord@test.com");
        landlordDto.setPhoneNumber("1234567890");

        UserApiDto tenantDto = new UserApiDto();
        tenantDto.setFullName("Test Tenant");
        tenantDto.setEmail("tenant@test.com");
        tenantDto.setPhoneNumber("0987654321");

        byte[] pdfBytes = new byte[]{1, 2, 3};
        String documentUrl = "http://example.com/lease.pdf";

        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(leaseStatusRepository.findByName(LeaseStatusName.INACTIVE)).thenReturn(Optional.of(inactiveStatus));
        when(propertyService.getPropertyPriceById(propertyId)).thenReturn(5000000L);
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(profileService.findUserById(landlordId)).thenReturn(Optional.of(landlordDto));
        when(profileService.findUserById(tenantId)).thenReturn(Optional.of(tenantDto));
        when(leaseRepository.save(any(Lease.class))).thenReturn(lease);
        when(leaseAgreementPdfService.generateLeaseAgreementPdf(any(), anyString(), anyString(), anyString(),
                anyString(), anyString(), anyString(), anyString(), anyString(), anyLong(), any(), any(), anyLong(), anyString()))
                .thenReturn(pdfBytes);
        when(fileStorageService.uploadFile(any(), anyString())).thenReturn(documentUrl);

        // Act
        LeaseResponse result = leaseService.createLease(createRequest, landlordId);

        // Assert
        assertNotNull(result);
        verify(leaseRepository, atLeastOnce()).save(any(Lease.class));
        verify(leaseAgreementPdfService).generateLeaseAgreementPdf(any(), anyString(), anyString(), anyString(),
                anyString(), anyString(), anyString(), anyString(), anyString(), anyLong(), any(), any(), anyLong(), anyString());
        verify(fileStorageService).uploadFile(any(), anyString());
    }

    @Test
    void createLease_NotLandlord_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> leaseService.createLease(createRequest, landlordId));
        verify(leaseRepository, never()).save(any());
    }

    @Test
    void createLease_PdfGenerationFails_ThrowsRuntimeException() throws IOException {
        // Arrange
        PropertyResponse property = new PropertyResponse();
        property.setType("APARTMENT");
        property.setAddress("123 Test St");

        UserApiDto landlordDto = new UserApiDto();
        landlordDto.setFullName("Test Landlord");
        landlordDto.setEmail("landlord@test.com");
        landlordDto.setPhoneNumber("1234567890");

        UserApiDto tenantDto = new UserApiDto();
        tenantDto.setFullName("Test Tenant");
        tenantDto.setEmail("tenant@test.com");
        tenantDto.setPhoneNumber("0987654321");

        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(leaseStatusRepository.findByName(LeaseStatusName.INACTIVE)).thenReturn(Optional.of(inactiveStatus));
        when(propertyService.getPropertyPriceById(propertyId)).thenReturn(5000000L);
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        when(profileService.findUserById(landlordId)).thenReturn(Optional.of(landlordDto));
        when(profileService.findUserById(tenantId)).thenReturn(Optional.of(tenantDto));
        when(leaseRepository.save(any(Lease.class))).thenReturn(lease);
        when(leaseAgreementPdfService.generateLeaseAgreementPdf(any(), anyString(), anyString(), anyString(),
                anyString(), anyString(), anyString(), anyString(), anyString(), anyLong(), any(), any(), anyLong(), anyString()))
                .thenThrow(new IOException("PDF generation failed"));

        // Act & Assert
        assertThrows(RuntimeException.class, () -> leaseService.createLease(createRequest, landlordId));
        verify(leaseRepository).delete(lease);
    }

    @Test
    void createLease_LandlordNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(leaseStatusRepository.findByName(LeaseStatusName.INACTIVE)).thenReturn(Optional.of(inactiveStatus));
        when(propertyService.getPropertyPriceById(propertyId)).thenReturn(5000000L);
        when(propertyService.getPropertyById(propertyId)).thenReturn(new PropertyResponse());
        when(profileService.findUserById(landlordId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> leaseService.createLease(createRequest, landlordId));
    }

    // Feature 2: getLeaseInfoForPayment
    @Test
    void getLeaseInfoForPayment_HappyPath_ReturnsLeasePaymentInfoDTO() {
        // Arrange
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));

        // Act
        Optional<LeasePaymentInfoDTO> result = leaseService.getLeaseInfoForPayment(leaseId);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(landlordId, result.get().getLandlordId());
        assertEquals(tenantId, result.get().getTenantId());
    }

    @Test
    void getLeaseInfoForPayment_LeaseNotFound_ReturnsEmpty() {
        // Arrange
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.empty());

        // Act
        Optional<LeasePaymentInfoDTO> result = leaseService.getLeaseInfoForPayment(leaseId);

        // Assert
        assertTrue(result.isEmpty());
    }

    // Feature 3: updateLeaseTransactionId
    @Test
    void updateLeaseTransactionId_HappyPath_ReturnsLeaseResponse() {
        // Arrange
        UUID transactionId = UUID.randomUUID();
        lease.setDocumentUrl("http://example.com/lease.pdf");
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));
        when(leaseStatusRepository.findByName(LeaseStatusName.ACTIVE)).thenReturn(Optional.of(activeStatus));
        when(leaseRepository.save(any(Lease.class))).thenReturn(lease);

        // Act
        LeaseResponse result = leaseService.updateLeaseTransactionId(leaseId, transactionId);

        // Assert
        assertNotNull(result);
        verify(leaseRepository).save(lease);
    }

    @Test
    void updateLeaseTransactionId_LeaseNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        UUID transactionId = UUID.randomUUID();
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, 
                () -> leaseService.updateLeaseTransactionId(leaseId, transactionId));
    }

    // Feature 4: getAllLeasesByLandlordId
    @Test
    void getAllLeasesByLandlordId_HappyPath_ReturnsList() {
        // Arrange
        List<Lease> leases = Arrays.asList(lease);
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(leaseRepository.findAllLeasesByLandlordId(landlordId)).thenReturn(leases);

        // Act
        List<LeaseResponse> result = leaseService.getAllLeasesByLandlordId(landlordId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getAllLeasesByLandlordId_NotLandlord_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> leaseService.getAllLeasesByLandlordId(landlordId));
    }

    // Feature 5: getAllActiveLeasesByLandlordIdAndStatus
    @Test
    void getAllActiveLeasesByLandlordIdAndStatus_HappyPath_ReturnsList() {
        // Arrange
        List<Lease> leases = Arrays.asList(lease);
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(leaseStatusRepository.findByName(LeaseStatusName.ACTIVE)).thenReturn(Optional.of(activeStatus));
        when(leaseRepository.findAllActiveLeasesByLandlordIdAndStatus(landlordId, activeStatus)).thenReturn(leases);

        // Act
        List<LeaseResponse> result = leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, "ACTIVE");

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getAllActiveLeasesByLandlordIdAndStatus_InvalidStatus_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, "INVALID"));
    }

    @Test
    void getAllActiveLeasesByLandlordIdAndStatus_NotLandlord_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, "ACTIVE"));
    }

    @Test
    void getAllActiveLeasesByLandlordIdAndStatus_EmptyResult_ReturnsEmptyList() {
        // Arrange
        when(profileService.userHasRole(landlordId, "ROLE_LANDLORD")).thenReturn(true);
        when(leaseStatusRepository.findByName(LeaseStatusName.ACTIVE)).thenReturn(Optional.of(activeStatus));
        when(leaseRepository.findAllActiveLeasesByLandlordIdAndStatus(landlordId, activeStatus))
                .thenReturn(List.of());

        // Act
        List<LeaseResponse> result = leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, "ACTIVE");

        // Assert
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    // Feature 6: getAllLeasesByTenantId
    @Test
    void getAllLeasesByTenantId_HappyPath_ReturnsList() {
        // Arrange
        List<Lease> leases = Arrays.asList(lease);
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(true);
        when(leaseRepository.findAllLeasesByTenantId(tenantId)).thenReturn(leases);

        // Act
        List<LeaseResponse> result = leaseService.getAllLeasesByTenantId(tenantId);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getAllLeasesByTenantId_NotTenant_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> leaseService.getAllLeasesByTenantId(tenantId));
    }

    // Feature 7: getAllActiveLeasesByTenantIdAndStatus
    @Test
    void getAllActiveLeasesByTenantIdAndStatus_HappyPath_ReturnsList() {
        // Arrange
        List<Lease> leases = Arrays.asList(lease);
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(true);
        when(leaseStatusRepository.findByName(LeaseStatusName.ACTIVE)).thenReturn(Optional.of(activeStatus));
        when(leaseRepository.findAllActiveLeasesByTenantIdAndStatus(tenantId, activeStatus)).thenReturn(leases);

        // Act
        List<LeaseResponse> result = leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE");

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    void getAllActiveLeasesByTenantIdAndStatus_InvalidStatus_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(true);

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "INVALID"));
    }

    @Test
    void getAllActiveLeasesByTenantIdAndStatus_NotTenant_ThrowsIllegalStateException() {
        // Arrange
        when(profileService.userHasRole(tenantId, "ROLE_TENANT")).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalStateException.class, 
                () -> leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE"));
    }

    // Feature 8: activateLease
    @Test
    void activateLease_HappyPath_Landlord_ActivatesLease() {
        // Arrange
        lease.setDocumentUrl("http://example.com/lease.pdf");
        // propertyService.getPropertyById is NOT called when isLandlord = true

        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));
        doNothing().when(leaseEventProducer).publishLeaseStatusChange(any(LeaseStatusChangeEvent.class));
        // Mock second findById call after event publishing
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));

        // Act
        LeaseResponse result = leaseService.activateLease(leaseId, landlordId);

        // Assert
        assertNotNull(result);
        verify(leaseEventProducer).publishLeaseStatusChange(any(LeaseStatusChangeEvent.class));
    }

    @Test
    void activateLease_HappyPath_PropertyManager_ActivatesLease() {
        // Arrange
        UUID managerId = UUID.randomUUID();
        lease.setDocumentUrl("http://example.com/lease.pdf");
        PropertyResponse property = new PropertyResponse();
        property.setId(propertyId);
        property.setManagerID(managerId);

        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);
        doNothing().when(leaseEventProducer).publishLeaseStatusChange(any(LeaseStatusChangeEvent.class));
        // Mock second findById call after event publishing
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));

        // Act
        LeaseResponse result = leaseService.activateLease(leaseId, managerId);

        // Assert
        assertNotNull(result);
        verify(leaseEventProducer).publishLeaseStatusChange(any(LeaseStatusChangeEvent.class));
    }

    @Test
    void activateLease_LeaseNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class,
                () -> leaseService.activateLease(leaseId, landlordId));
        verify(leaseEventProducer, never()).publishLeaseStatusChange(any());
    }

    @Test
    void activateLease_AlreadyActive_ThrowsIllegalStateException() {
        // Arrange
        lease.setStatus(activeStatus);
        lease.setDocumentUrl("http://example.com/lease.pdf");
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> leaseService.activateLease(leaseId, landlordId)
        );
        assertTrue(exception.getMessage().contains("already ACTIVE"));
        verify(leaseEventProducer, never()).publishLeaseStatusChange(any());
    }

    @Test
    void activateLease_NotInactiveStatus_ThrowsIllegalStateException() {
        // Arrange
        // Lease is already ACTIVE, which is not INACTIVE
        lease.setStatus(activeStatus);
        lease.setDocumentUrl("http://example.com/lease.pdf");
        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> leaseService.activateLease(leaseId, landlordId)
        );
        // When lease is ACTIVE, message is "Lease is already ACTIVE"
        assertTrue(exception.getMessage().contains("ACTIVE"));
        verify(leaseEventProducer, never()).publishLeaseStatusChange(any());
    }

    @Test
    void activateLease_UnauthorizedUser_ThrowsIllegalStateException() {
        // Arrange
        UUID unauthorizedUserId = UUID.randomUUID();
        lease.setDocumentUrl("http://example.com/lease.pdf");
        PropertyResponse property = new PropertyResponse();
        property.setId(propertyId);
        property.setManagerID(null);

        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));
        when(propertyService.getPropertyById(propertyId)).thenReturn(property);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> leaseService.activateLease(leaseId, unauthorizedUserId)
        );
        assertTrue(exception.getMessage().contains("landlord") || exception.getMessage().contains("property manager"));
        verify(leaseEventProducer, never()).publishLeaseStatusChange(any());
    }

    @Test
    void activateLease_NoDocumentUrl_ThrowsIllegalStateException() {
        // Arrange
        lease.setDocumentUrl(null);
        // propertyService.getPropertyById is NOT called when isLandlord = true

        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> leaseService.activateLease(leaseId, landlordId)
        );
        assertTrue(exception.getMessage().contains("lease agreement document"));
        verify(leaseEventProducer, never()).publishLeaseStatusChange(any());
    }

    @Test
    void activateLease_PendingDocumentUrl_ThrowsIllegalStateException() {
        // Arrange
        lease.setDocumentUrl("pending");
        // propertyService.getPropertyById is NOT called when isLandlord = true

        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> leaseService.activateLease(leaseId, landlordId)
        );
        assertTrue(exception.getMessage().contains("lease agreement document"));
        verify(leaseEventProducer, never()).publishLeaseStatusChange(any());
    }

    @Test
    void activateLease_BlankDocumentUrl_ThrowsIllegalStateException() {
        // Arrange
        lease.setDocumentUrl("   ");
        // propertyService.getPropertyById is NOT called when isLandlord = true

        when(leaseRepository.findById(leaseId)).thenReturn(Optional.of(lease));

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> leaseService.activateLease(leaseId, landlordId)
        );
        assertTrue(exception.getMessage().contains("lease agreement document"));
        verify(leaseEventProducer, never()).publishLeaseStatusChange(any());
    }
}

