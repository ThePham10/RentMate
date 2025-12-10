package com.rentmate.modules.payment.controller;

import com.rentmate.modules.payment.api.PaymentService;
import com.rentmate.modules.payment.dto.CreatePaymentRequest;
import com.rentmate.modules.payment.dto.PaymentResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Tag(name = "Payment Management")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    @Operation(summary = "Create a new payment transaction")
    @PostMapping
    public ResponseEntity<PaymentResponse> createPayment(@Valid @RequestBody CreatePaymentRequest request) {
        PaymentResponse createdPayment = paymentService.createPayment(request);
        return ResponseEntity
                .created(URI.create("/api/payment/" + createdPayment.getId()))
                .body(createdPayment);
    }

    @Operation(summary = "Get payment transaction by ID")
    @GetMapping("/{paymentId}")
    public ResponseEntity<PaymentResponse> getPaymentById(
            @Parameter(description = "Payment Transaction ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID paymentId) {
        PaymentResponse payment = paymentService.getPaymentById(paymentId);
        return ResponseEntity.ok(payment);
    }
}

