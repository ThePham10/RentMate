package com.rentmate.modules.payment.dto;

import com.rentmate.modules.payment.internal.model.PaymentTransaction;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
public class PaymentResponse {
    private UUID id;
    private UUID leaseId;
    private UUID senderId;
    private UUID receiverId;
    private Long amount;
    private String currency;
    private String invoiceUrl;
    private UUID invoiceId;
    private String paymentMethod;
    private Instant createdAt;
    private Instant updatedAt;

    public static PaymentResponse fromPaymentTransaction(PaymentTransaction transaction) {
        PaymentResponse response = new PaymentResponse();
        response.setId(transaction.getId());
        response.setLeaseId(transaction.getLeaseId());
        response.setSenderId(transaction.getSenderId());
        response.setReceiverId(transaction.getReceiverId());
        response.setAmount(transaction.getAmount());
        response.setCurrency(transaction.getCurrency());
        response.setInvoiceUrl(transaction.getInvoiceUrl());
        response.setInvoiceId(transaction.getInvoiceId());
        response.setPaymentMethod(transaction.getPaymentMethod());
        response.setCreatedAt(transaction.getCreatedAt());
        response.setUpdatedAt(transaction.getUpdatedAt());
        return response;
    }
}

