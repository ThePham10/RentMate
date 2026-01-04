package com.rentmate.modules.payment.controller;

import com.rentmate.modules.payment.api.InvoiceService;
import com.rentmate.modules.payment.dto.InvoiceResponse;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
@Tag(name = "Invoice Management")
@SecurityRequirement(name = "bearerAuth")
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final ProfileService profileService;

    @Operation(summary = "Get all invoices for a lease")
    @GetMapping("/lease/{leaseId}")
    public ResponseEntity<List<InvoiceResponse>> getInvoicesByLeaseId(
            @PathVariable UUID leaseId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        List<InvoiceResponse> invoices = invoiceService.getInvoicesByLeaseId(leaseId);
        return ResponseEntity.ok(invoices);
    }

    @Operation(summary = "Get unpaid invoices for the current tenant")
    @GetMapping("/tenant/unpaid")
    public ResponseEntity<List<InvoiceResponse>> getUnpaidInvoicesForTenant(
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<InvoiceResponse> invoices = invoiceService.getUnpaidInvoicesByTenantId(currentUser.getUserId());
        return ResponseEntity.ok(invoices);
    }

    @Operation(
        summary = "Get all invoices for the current tenant",
        description = "Returns all invoices (paid, unpaid, overdue) for all leases of the authenticated tenant. " +
                     "This includes invoices that were automatically created when leases became ACTIVE."
    )
    @GetMapping("/tenant/all")
    public ResponseEntity<List<InvoiceResponse>> getAllInvoicesForTenant(
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<InvoiceResponse> invoices = invoiceService.getAllInvoicesByTenantId(currentUser.getUserId());
        return ResponseEntity.ok(invoices);
    }

    @Operation(summary = "Get all invoices for the current landlord")
    @GetMapping("/landlord")
    public ResponseEntity<List<InvoiceResponse>> getInvoicesForLandlord(
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<InvoiceResponse> invoices = invoiceService.getInvoicesByLandlordId(currentUser.getUserId());
        return ResponseEntity.ok(invoices);
    }

    @Operation(summary = "Get a specific invoice by ID")
    @GetMapping("/{invoiceId}")
    public ResponseEntity<InvoiceResponse> getInvoiceById(
            @PathVariable UUID invoiceId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        InvoiceResponse invoice = invoiceService.getInvoiceById(invoiceId);
        return ResponseEntity.ok(invoice);
    }

    @Operation(summary = "Get payment report for the current landlord (statistics and summaries)")
    @GetMapping("/landlord/report")
    public ResponseEntity<com.rentmate.modules.payment.dto.PaymentReportResponse> getPaymentReport(
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        com.rentmate.modules.payment.dto.PaymentReportResponse report = 
            invoiceService.getPaymentReportByLandlordId(currentUser.getUserId());
        return ResponseEntity.ok(report);
    }
}

