package com.rentmate.modules.payment.api;

import com.rentmate.modules.payment.dto.CreatePaymentFromInvoiceRequest;
import com.rentmate.modules.payment.dto.CreatePaymentRequest;
import com.rentmate.modules.payment.dto.PaymentResponse;

import java.util.List;
import java.util.UUID;

public interface PaymentService {
    PaymentResponse createPayment(CreatePaymentRequest request);
    
    /**
     * Create a fake payment from an invoice (new invoice-based payment flow)
     */
    PaymentResponse createPaymentFromInvoice(CreatePaymentFromInvoiceRequest request);
    
    PaymentResponse getPaymentById(UUID paymentId);
    
    List<PaymentResponse> getListPaymentByTenantId(UUID tenantId);
    
    List<PaymentResponse> getListPaymentByLandlordId(UUID landlordId);
    
    /**
     * Get payment history for a specific invoice
     */
    List<PaymentResponse> getPaymentsByInvoiceId(UUID invoiceId);
}

