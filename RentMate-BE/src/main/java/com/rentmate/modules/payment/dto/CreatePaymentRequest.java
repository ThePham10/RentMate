package com.rentmate.modules.payment.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class CreatePaymentRequest {
    @NotNull(message = "Lease ID is required")
    private UUID leaseId;
}

