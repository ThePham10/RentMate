package com.rentmate.modules.payment.controller;

import com.rentmate.modules.payment.api.PaymentService;
import com.rentmate.modules.payment.dto.CreatePaymentFromInvoiceRequest;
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
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@Tag(name = "Payment Management")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    @Operation(summary = "Create a new payment transaction (legacy - use invoice-based payment instead)")
    @PostMapping
    public ResponseEntity<PaymentResponse> createPayment(@Valid @RequestBody CreatePaymentRequest request) {
        PaymentResponse createdPayment = paymentService.createPayment(request);
        return ResponseEntity
                .created(URI.create("/api/payment/" + createdPayment.getId()))
                .body(createdPayment);
    }

    @Operation(summary = "Create a payment from an invoice (fake payment - updates invoice status to PAID)")
    @PostMapping("/from-invoice")
    public ResponseEntity<PaymentResponse> createPaymentFromInvoice(@Valid @RequestBody CreatePaymentFromInvoiceRequest request) {
        PaymentResponse createdPayment = paymentService.createPaymentFromInvoice(request);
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

    @Operation(summary = "Get list of payment transactions by tenant ID (sender_id)")
    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<PaymentResponse>> getListPaymentByTenantId(
            @Parameter(description = "Tenant ID (sender_id)", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID tenantId) {
        List<PaymentResponse> payments = paymentService.getListPaymentByTenantId(tenantId);
        return ResponseEntity.ok(payments);
    }

    @Operation(summary = "Get list of payment transactions by landlord ID (receiver_id)")
    @GetMapping("/landlord/{landlordId}")
    public ResponseEntity<List<PaymentResponse>> getListPaymentByLandlordId(
            @Parameter(description = "Landlord ID (receiver_id)", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID landlordId) {
        List<PaymentResponse> payments = paymentService.getListPaymentByLandlordId(landlordId);
        return ResponseEntity.ok(payments);
    }

    @Operation(summary = "Get payment transactions for a specific invoice")
    @GetMapping("/invoice/{invoiceId}")
    public ResponseEntity<List<PaymentResponse>> getPaymentsByInvoiceId(
            @Parameter(description = "Invoice ID", required = true)
            @PathVariable UUID invoiceId) {
        List<PaymentResponse> payments = paymentService.getPaymentsByInvoiceId(invoiceId);
        return ResponseEntity.ok(payments);
    }
}

