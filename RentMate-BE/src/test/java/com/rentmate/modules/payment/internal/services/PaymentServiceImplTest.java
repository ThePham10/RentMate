package com.rentmate.modules.payment.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.api.dto.LeaseStatusChangeEvent;
import com.rentmate.modules.lease.dto.LeasePaymentInfoDTO;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.lease.internal.services.LeaseEventProducer;
import com.rentmate.modules.payment.dto.CreatePaymentRequest;
import com.rentmate.modules.payment.dto.PaymentResponse;
import com.rentmate.modules.payment.internal.model.PaymentTransaction;
import com.rentmate.modules.payment.internal.repository.PaymentTransactionRepository;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.IOException;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentServiceImplTest {

    @Mock
    private PaymentTransactionRepository paymentTransactionRepository;

    @Mock
    private LeaseService leaseService;

    @Mock
    private InvoicePdfService invoicePdfService;

    @Mock
    private FileStorageService fileStorageService;

    @Mock
    private ProfileService profileService;

    @Mock
    private LeaseEventProducer leaseEventProducer;

    @InjectMocks
    private PaymentServiceImpl paymentService;

    private CreatePaymentRequest createRequest;
    private LeasePaymentInfoDTO leaseInfo;
    private PaymentTransaction transaction;
    private UUID leaseId;
    private UUID tenantId;
    private UUID landlordId;
    private UUID transactionId;

    @BeforeEach
    void setUp() {
        leaseId = UUID.randomUUID();
        tenantId = UUID.randomUUID();
        landlordId = UUID.randomUUID();
        transactionId = UUID.randomUUID();

        createRequest = new CreatePaymentRequest();
        createRequest.setLeaseId(leaseId);

        leaseInfo = new LeasePaymentInfoDTO();
        leaseInfo.setTenantId(tenantId);
        leaseInfo.setLandlordId(landlordId);
        leaseInfo.setAmount(5000000L);

        transaction = new PaymentTransaction();
        transaction.setId(transactionId);
        transaction.setLeaseId(leaseId);
        transaction.setSenderId(tenantId);
        transaction.setReceiverId(landlordId);
        transaction.setAmount(5000000L);
        transaction.setCurrency("VND");
        transaction.setInvoiceUrl("http://example.com/invoice.pdf");
    }

    // Feature 1: createPayment
    @Test
    void createPayment_HappyPath_ReturnsPaymentResponse() throws IOException {
        // Arrange
        UserApiDto tenantDto = new UserApiDto();
        tenantDto.setUserId(tenantId);
        tenantDto.setFullName("Test Tenant");

        UserApiDto landlordDto = new UserApiDto();
        landlordDto.setUserId(landlordId);
        landlordDto.setFullName("Test Landlord");

        byte[] pdfBytes = new byte[]{1, 2, 3};
        String invoiceUrl = "http://example.com/invoice.pdf";

        when(leaseService.getLeaseInfoForPayment(leaseId)).thenReturn(Optional.of(leaseInfo));
        when(profileService.findUserById(tenantId)).thenReturn(Optional.of(tenantDto));
        when(profileService.findUserById(landlordId)).thenReturn(Optional.of(landlordDto));
        when(paymentTransactionRepository.save(any(PaymentTransaction.class))).thenReturn(transaction);
        when(invoicePdfService.generateInvoicePdf(any(), anyString(), anyString(), anyLong(), anyString()))
                .thenReturn(pdfBytes);
        when(fileStorageService.uploadFile(any(), anyString())).thenReturn(invoiceUrl);
        
        // Mock LeaseResponse for updateLeaseTransactionId
        LeaseResponse leaseResponse = new LeaseResponse();
        when(leaseService.updateLeaseTransactionId(any(), any())).thenReturn(leaseResponse);
        doNothing().when(leaseEventProducer).publishLeaseStatusChange(any(LeaseStatusChangeEvent.class));

        // Act
        PaymentResponse result = paymentService.createPayment(createRequest);

        // Assert
        assertNotNull(result);
        verify(paymentTransactionRepository, atLeastOnce()).save(any(PaymentTransaction.class));
        verify(invoicePdfService).generateInvoicePdf(any(), anyString(), anyString(), anyLong(), anyString());
        verify(fileStorageService).uploadFile(any(), anyString());
        verify(leaseService).updateLeaseTransactionId(leaseId, transactionId);
        verify(leaseEventProducer).publishLeaseStatusChange(any(LeaseStatusChangeEvent.class));
    }

    @Test
    void createPayment_LeaseNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(leaseService.getLeaseInfoForPayment(leaseId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> paymentService.createPayment(createRequest));
        verify(paymentTransactionRepository, never()).save(any());
    }

    @Test
    void createPayment_PdfGenerationFails_ThrowsRuntimeException() throws IOException {
        // Arrange
        UserApiDto tenantDto = new UserApiDto();
        tenantDto.setUserId(tenantId);
        tenantDto.setFullName("Test Tenant");

        UserApiDto landlordDto = new UserApiDto();
        landlordDto.setUserId(landlordId);
        landlordDto.setFullName("Test Landlord");

        when(leaseService.getLeaseInfoForPayment(leaseId)).thenReturn(Optional.of(leaseInfo));
        when(profileService.findUserById(tenantId)).thenReturn(Optional.of(tenantDto));
        when(profileService.findUserById(landlordId)).thenReturn(Optional.of(landlordDto));
        when(paymentTransactionRepository.save(any(PaymentTransaction.class))).thenReturn(transaction);
        when(invoicePdfService.generateInvoicePdf(any(), anyString(), anyString(), anyLong(), anyString()))
                .thenThrow(new IOException("PDF generation failed"));

        // Act & Assert
        assertThrows(RuntimeException.class, () -> paymentService.createPayment(createRequest));
        verify(paymentTransactionRepository).delete(transaction);
    }

    @Test
    void createPayment_CloudinaryUploadFails_ThrowsRuntimeException() throws IOException {
        // Arrange
        UserApiDto tenantDto = new UserApiDto();
        tenantDto.setUserId(tenantId);
        tenantDto.setFullName("Test Tenant");

        UserApiDto landlordDto = new UserApiDto();
        landlordDto.setUserId(landlordId);
        landlordDto.setFullName("Test Landlord");

        byte[] pdfBytes = new byte[]{1, 2, 3};

        when(leaseService.getLeaseInfoForPayment(leaseId)).thenReturn(Optional.of(leaseInfo));
        when(profileService.findUserById(tenantId)).thenReturn(Optional.of(tenantDto));
        when(profileService.findUserById(landlordId)).thenReturn(Optional.of(landlordDto));
        when(paymentTransactionRepository.save(any(PaymentTransaction.class))).thenReturn(transaction);
        when(invoicePdfService.generateInvoicePdf(any(), anyString(), anyString(), anyLong(), anyString()))
                .thenReturn(pdfBytes);
        when(fileStorageService.uploadFile(any(), anyString())).thenThrow(new IOException("Upload failed"));

        // Act & Assert
        assertThrows(RuntimeException.class, () -> paymentService.createPayment(createRequest));
        verify(paymentTransactionRepository).delete(transaction);
    }

    @Test
    void createPayment_ZeroAmountBoundary_PersistsAndReturnsResponse() throws IOException {
        // Arrange
        leaseInfo.setAmount(0L);
        UserApiDto tenantDto = new UserApiDto();
        tenantDto.setUserId(tenantId);
        tenantDto.setFullName("Test Tenant");

        UserApiDto landlordDto = new UserApiDto();
        landlordDto.setUserId(landlordId);
        landlordDto.setFullName("Test Landlord");

        byte[] pdfBytes = new byte[]{1, 2, 3};
        String invoiceUrl = "http://example.com/invoice.pdf";

        when(leaseService.getLeaseInfoForPayment(leaseId)).thenReturn(Optional.of(leaseInfo));
        when(profileService.findUserById(tenantId)).thenReturn(Optional.of(tenantDto));
        when(profileService.findUserById(landlordId)).thenReturn(Optional.of(landlordDto));
        // Return the actual transaction passed to save (which will have amount 0L)
        when(paymentTransactionRepository.save(any(PaymentTransaction.class))).thenAnswer(invocation -> {
            PaymentTransaction savedTransaction = invocation.getArgument(0);
            savedTransaction.setId(transactionId); // Set ID for the response
            return savedTransaction;
        });
        when(invoicePdfService.generateInvoicePdf(any(), anyString(), anyString(), anyLong(), anyString()))
                .thenReturn(pdfBytes);
        when(fileStorageService.uploadFile(any(), anyString())).thenReturn(invoiceUrl);
        when(leaseService.updateLeaseTransactionId(any(), any())).thenReturn(new LeaseResponse());
        doNothing().when(leaseEventProducer).publishLeaseStatusChange(any(LeaseStatusChangeEvent.class));

        // Act
        PaymentResponse result = paymentService.createPayment(createRequest);

        // Assert
        assertNotNull(result);
        assertEquals(0L, result.getAmount());
        verify(paymentTransactionRepository, atLeastOnce()).save(any(PaymentTransaction.class));
    }

    // Feature 2: getPaymentById
    @Test
    void getPaymentById_HappyPath_ReturnsPaymentResponse() {
        // Arrange
        when(paymentTransactionRepository.findById(transactionId)).thenReturn(Optional.of(transaction));

        // Act
        PaymentResponse result = paymentService.getPaymentById(transactionId);

        // Assert
        assertNotNull(result);
        verify(paymentTransactionRepository).findById(transactionId);
    }

    @Test
    void getPaymentById_PaymentNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(paymentTransactionRepository.findById(transactionId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> paymentService.getPaymentById(transactionId));
    }
}

