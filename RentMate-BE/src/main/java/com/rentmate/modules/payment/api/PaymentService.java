package com.rentmate.modules.payment.api;

import com.rentmate.modules.payment.dto.CreatePaymentRequest;
import com.rentmate.modules.payment.dto.PaymentResponse;

import java.util.List;
import java.util.UUID;

public interface PaymentService {
    PaymentResponse createPayment(CreatePaymentRequest request);
    
    PaymentResponse getPaymentById(UUID paymentId);
    
    List<PaymentResponse> getListPaymentByTenantId(UUID tenantId);
    
    List<PaymentResponse> getListPaymentByLandlordId(UUID landlordId);
}

