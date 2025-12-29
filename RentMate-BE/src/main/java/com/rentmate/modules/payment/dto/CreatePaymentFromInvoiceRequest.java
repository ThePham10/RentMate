package com.rentmate.modules.payment.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class CreatePaymentFromInvoiceRequest {
    @NotNull(message = "Invoice ID is required")
    private UUID invoiceId;
    
    private String paymentMethod; // e.g., "Bank Transfer", "Cash"
}

