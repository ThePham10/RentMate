package com.rentmate.modules.payment.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.api.dto.LeaseStatusChangeEvent;
import com.rentmate.modules.lease.dto.LeasePaymentInfoDTO;
import com.rentmate.modules.lease.internal.services.LeaseEventProducer;
import com.rentmate.modules.document.api.DocumentService;
import com.rentmate.modules.document.internal.model.RelatedEntityType;
import com.rentmate.modules.notification.api.NotificationService;
import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
import com.rentmate.modules.payment.api.InvoiceService;
import com.rentmate.modules.payment.api.PaymentService;
import com.rentmate.modules.payment.dto.CreatePaymentFromInvoiceRequest;
import com.rentmate.modules.payment.dto.CreatePaymentRequest;
import com.rentmate.modules.payment.dto.PaymentResponse;
import com.rentmate.modules.payment.internal.model.Invoice;
import com.rentmate.modules.payment.internal.model.InvoiceStatus;
import com.rentmate.modules.payment.internal.model.PaymentTransaction;
import com.rentmate.modules.payment.internal.repository.InvoiceRepository;
import com.rentmate.modules.payment.internal.repository.PaymentTransactionRepository;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.rentmate.modules.payment.internal.util.ByteArrayMultipartFile;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    private final PaymentTransactionRepository paymentTransactionRepository;
    private final InvoiceRepository invoiceRepository;
    private final InvoiceService invoiceService;
    private final DocumentService documentService;
    private final LeaseService leaseService;
    private final InvoicePdfService invoicePdfService;
    private final FileStorageService fileStorageService;
    private final ProfileService profileService;
    private final LeaseEventProducer leaseEventProducer;
    private final NotificationService notificationService;

    private static final String CURRENCY_VND = "VND";
    private static final String INVOICE_FOLDER = "invoices";

    @Override
    public PaymentResponse createPayment(CreatePaymentRequest request) {
        // Get lease payment info
        LeasePaymentInfoDTO leaseInfo = leaseService.getLeaseInfoForPayment(request.getLeaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Lease", "id", request.getLeaseId().toString()));

        UUID senderId = leaseInfo.getTenantId();
        UUID receiverId = leaseInfo.getLandlordId();
        Long amount = leaseInfo.getAmount();

        // Get user names for invoice
        String senderName = profileService.findUserById(senderId)
                .map(UserApiDto::getFullName)
                .orElse(null);
        
        String receiverName = profileService.findUserById(receiverId)
                .map(UserApiDto::getFullName)
                .orElse(null);

        // Create payment transaction first to get the ID
        // Use a temporary placeholder URL that will be updated after PDF upload
        PaymentTransaction transaction = new PaymentTransaction();
        transaction.setLeaseId(request.getLeaseId());
        transaction.setSenderId(senderId);
        transaction.setReceiverId(receiverId);
        transaction.setAmount(amount);
        transaction.setCurrency(CURRENCY_VND);
        transaction.setInvoiceUrl("pending"); // Temporary placeholder
        
        PaymentTransaction savedTransaction = paymentTransactionRepository.save(transaction);
        UUID transactionId = savedTransaction.getId();

        try {
            // Generate invoice PDF using the saved transaction ID
            byte[] pdfBytes = invoicePdfService.generateInvoicePdf(
                    transactionId,
                    senderName,
                    receiverName,
                    amount,
                    CURRENCY_VND
            );

            // Convert byte array to MultipartFile
            String fileName = "invoice_" + transactionId.toString() + ".pdf";
            MultipartFile pdfFile = new ByteArrayMultipartFile(
                    pdfBytes,
                    "file",
                    fileName,
                    "application/pdf"
            );

            // Upload to Cloudinary
            String invoiceUrl = fileStorageService.uploadFile(pdfFile, INVOICE_FOLDER);

            // Update transaction with invoice URL
            savedTransaction.setInvoiceUrl(invoiceUrl);
            PaymentTransaction finalTransaction = paymentTransactionRepository.save(savedTransaction);

            // Update lease with transaction ID and trigger status change event
            updateLeaseWithTransaction(request.getLeaseId(), finalTransaction.getId());

            log.info("Payment transaction created successfully: {}", finalTransaction.getId());

            return PaymentResponse.fromPaymentTransaction(finalTransaction);
        } catch (IOException e) {
            log.error("Error creating payment transaction: ", e);
            // Clean up the transaction if PDF generation/upload fails
            paymentTransactionRepository.delete(savedTransaction);
            throw new RuntimeException("Failed to generate or upload invoice: " + e.getMessage(), e);
        }
    }

    @Override
    public PaymentResponse getPaymentById(UUID paymentId) {
        PaymentTransaction transaction = paymentTransactionRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment Transaction", "id", paymentId.toString()));

        return PaymentResponse.fromPaymentTransaction(transaction);
    }

    @Override
    public List<PaymentResponse> getListPaymentByTenantId(UUID tenantId) {
        List<PaymentTransaction> transactions = paymentTransactionRepository.findBySenderId(tenantId);
        return transactions.stream()
                .map(PaymentResponse::fromPaymentTransaction)
                .collect(Collectors.toList());
    }

    @Override
    public List<PaymentResponse> getListPaymentByLandlordId(UUID landlordId) {
        List<PaymentTransaction> transactions = paymentTransactionRepository.findByReceiverId(landlordId);
        return transactions.stream()
                .map(PaymentResponse::fromPaymentTransaction)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PaymentResponse createPaymentFromInvoice(CreatePaymentFromInvoiceRequest request) {
        log.info("Creating payment from invoice: {}", request.getInvoiceId());
        
        // Get the invoice
        Invoice invoice = invoiceRepository.findById(request.getInvoiceId())
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", request.getInvoiceId().toString()));
        
        // Check if invoice is already paid
        if (invoice.getStatus() == InvoiceStatus.PAID) {
            throw new IllegalStateException("Invoice is already paid");
        }
        
        // Get lease payment info
        LeasePaymentInfoDTO leaseInfo = leaseService.getLeaseInfoForPayment(invoice.getLeaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Lease", "id", invoice.getLeaseId().toString()));

        UUID senderId = leaseInfo.getTenantId();
        UUID receiverId = leaseInfo.getLandlordId();
        Long amount = invoice.getAmount();

        // Get user names for invoice PDF
        String senderName = profileService.findUserById(senderId)
                .map(UserApiDto::getFullName)
                .orElse(null);
        
        String receiverName = profileService.findUserById(receiverId)
                .map(UserApiDto::getFullName)
                .orElse(null);

        // Create payment transaction (FAKE PAYMENT - no external payment gateway)
        PaymentTransaction transaction = new PaymentTransaction();
        transaction.setLeaseId(invoice.getLeaseId());
        transaction.setInvoiceId(invoice.getId());
        transaction.setSenderId(senderId);
        transaction.setReceiverId(receiverId);
        transaction.setAmount(amount);
        transaction.setCurrency(CURRENCY_VND);
        transaction.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "Bank Transfer");
        transaction.setInvoiceUrl("pending"); // Temporary placeholder
        
        PaymentTransaction savedTransaction = paymentTransactionRepository.save(transaction);
        UUID transactionId = savedTransaction.getId();

        try {
            // Generate invoice PDF using the saved transaction ID
            byte[] pdfBytes = invoicePdfService.generateInvoicePdf(
                    transactionId,
                    senderName,
                    receiverName,
                    amount,
                    CURRENCY_VND
            );

            // Convert byte array to MultipartFile
            String fileName = "invoice_" + transactionId.toString() + ".pdf";
            MultipartFile pdfFile = new ByteArrayMultipartFile(
                    pdfBytes,
                    "file",
                    fileName,
                    "application/pdf"
            );

            // Upload to Cloudinary
            String invoiceUrl = fileStorageService.uploadFile(pdfFile, INVOICE_FOLDER);

            // Update transaction with invoice URL
            savedTransaction.setInvoiceUrl(invoiceUrl);
            PaymentTransaction finalTransaction = paymentTransactionRepository.save(savedTransaction);

            // Mark invoice as PAID
            invoiceService.markInvoiceAsPaid(invoice.getId());

            // Notify landlord about payment
            try {
                CreateNotificationRequest notificationReq = new CreateNotificationRequest();
                notificationReq.setEvent("PAYMENT_PAID");
                notificationReq.setDescription(String.format(
                    "Payment received: %s VND for invoice #%s (Lease: %s)",
                    amount,
                    invoice.getId().toString().substring(0, 8),
                    invoice.getLeaseId().toString().substring(0, 8)
                ));
                notificationService.createNewNotification(notificationReq, receiverId);
                log.info("Sent payment notification to landlord: {}", receiverId);
            } catch (Exception e) {
                log.error("Failed to send payment notification to landlord {}: {}", receiverId, e.getMessage(), e);
                // Don't fail the payment if notification fails, but log the full error
            }

            // Save invoice PDF as a document
            try {
                documentService.saveDocument(
                        pdfFile,
                        RelatedEntityType.TRANSACTION,
                        finalTransaction.getId(),
                        INVOICE_FOLDER
                );
                log.info("Saved invoice PDF as document for transaction: {}", transactionId);
            } catch (Exception e) {
                log.warn("Failed to save invoice PDF as document: {}", e.getMessage());
                // Don't fail the payment if document save fails
            }

            log.info("Payment transaction created successfully from invoice: {}", transactionId);

            return PaymentResponse.fromPaymentTransaction(finalTransaction);
        } catch (IOException e) {
            log.error("Error creating payment transaction: ", e);
            // Clean up the transaction if PDF generation/upload fails
            paymentTransactionRepository.delete(savedTransaction);
            throw new RuntimeException("Failed to generate or upload invoice: " + e.getMessage(), e);
        }
    }

    @Override
    public List<PaymentResponse> getPaymentsByInvoiceId(UUID invoiceId) {
        List<PaymentTransaction> transactions = paymentTransactionRepository.findByInvoiceId(invoiceId);
        return transactions.stream()
                .map(PaymentResponse::fromPaymentTransaction)
                .collect(Collectors.toList());
    }

    @Transactional
    private void updateLeaseWithTransaction(UUID leaseId, UUID transactionId) {
        // Update lease with transaction ID
        leaseService.updateLeaseTransactionId(leaseId, transactionId);
        
        // Publish event to change lease status from INACTIVE to ACTIVE
        // The consumer will get the propertyId from the lease
        LeaseStatusChangeEvent event = new LeaseStatusChangeEvent(
                leaseId,
                "ACTIVE",
                null // Property ID will be retrieved by the consumer from the lease
        );
        leaseEventProducer.publishLeaseStatusChange(event);
    }
}

