package com.rentmate.modules.lease.controller;

import java.net.URI;
import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.CreateLeaseRequest;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/lease")
@RequiredArgsConstructor
@Tag(name = "Lease Management")
@SecurityRequirement(name = "bearerAuth")
public class LeaseController {
    private final LeaseService leaseService;
    private final ProfileService profileService;

    @Operation(summary = "Create a new lease request")
    @PostMapping
    public ResponseEntity<LeaseResponse> createLease(@Valid @RequestBody CreateLeaseRequest request,
                                                           Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        LeaseResponse createdLease = leaseService.createLease(
                request,
                currentUserId
        );

        return ResponseEntity
                .created(URI.create("/api/leases/" + createdLease.getId()))
                .body(createdLease);
    }

    // ?????? co can controller hay khong ????????
    // @Operation(summary = "Update an existing lease request transaction id")
    // @PatchMapping("/{leaseId}/transaction/{transactionId}")
    // public ResponseEntity<LeaseResponse> updateLeaseTransactionId(
    //         @PathVariable UUID leaseId,
    //         @PathVariable UUID transactionId,
    //         Authentication authentication) {
    //     if (authentication == null || !authentication.isAuthenticated()) {
    //         throw new SecurityException("Need authenticated user.");
    //     }

    //     LeaseResponse updatedLease = leaseService.updateLeaseTransactionId(
    //             leaseId,
    //             transactionId
    //     );

    //     return ResponseEntity.ok(updatedLease);
    // }

    @Operation(summary = "Get all lease of landlord by landlord ID")
    @GetMapping("/all-landlord-leases/{landlordId}")
    public ResponseEntity<List<LeaseResponse>> getAllLandlordLeases(
            @Parameter(description = "Landlord ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID landlordId) {
        List<LeaseResponse> leases = leaseService.getAllLeasesByLandlordId(landlordId);
        return ResponseEntity.ok(leases);
    }

    @Operation(summary = "Get all lease of landlord by landlord ID and status")
    @GetMapping("/all-landlord-leases/{leaseStatusName}/{landlordId}")
    public ResponseEntity<List<LeaseResponse>> getAllActiveLandlordLeases(
        @Parameter(description = "Lease Status Name", required = true, example = "ACTIVE") 
        @PathVariable String leaseStatusName,
        @Parameter(description = "Landlord ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
        @PathVariable UUID landlordId){
        List<LeaseResponse> leases = leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, leaseStatusName);
        return ResponseEntity.ok(leases);
    }

    @Operation(summary = "Get all lease of tenant by tenant ID")
    @GetMapping("/all-tenant-leases/{tenantId}")
    public ResponseEntity<List<LeaseResponse>> getAllTenantLeases(
            @Parameter(description = "Tenant ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID tenantId) {
        List<LeaseResponse> leases = leaseService.getAllLeasesByTenantId(tenantId);
        return ResponseEntity.ok(leases);
    }

    @Operation(summary = "Get all lease of tenant by tenant ID and status")
    @GetMapping("/all-tenant-leases/{leaseStatusName}/{tenantId}")
    public ResponseEntity<List<LeaseResponse>> getAllActiveTenantLeases(
        @Parameter(description = "Lease Status Name", required = true, example = "ACTIVE") 
        @PathVariable String leaseStatusName,
        @Parameter(description = "Tenant ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
        @PathVariable UUID tenantId){
        List<LeaseResponse> leases = leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, leaseStatusName);
        return ResponseEntity.ok(leases);
    }

    @Operation(
        summary = "Manually activate a lease (change status from INACTIVE to ACTIVE)",
        description = "Only the landlord or property manager assigned to the property can activate the lease. " +
                     "This will automatically create recurring invoices for the lease period."
    )
    @PatchMapping("/{leaseId}/activate")
    public ResponseEntity<LeaseResponse> activateLease(
            @Parameter(description = "Lease ID to activate", required = true)
            @PathVariable UUID leaseId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        LeaseResponse activatedLease = leaseService.activateLease(leaseId, currentUserId);
        return ResponseEntity.ok(activatedLease);
    }
}
