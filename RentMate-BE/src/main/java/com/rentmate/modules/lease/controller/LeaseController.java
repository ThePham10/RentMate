package com.rentmate.modules.lease.controller;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.CreateLeaseRequest;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/api/lease")
@RequiredArgsConstructor
@Tag(name = "Lease Request Management")
@SecurityRequirement(name = "bearerAuth")
public class LeaseController {
    private final LeaseService leaseService;
    private final ProfileService profileService;

    @Operation(summary = "Create a new lease request")
    @PostMapping
    public ResponseEntity<LeaseResponse> createProperty(@Valid @RequestBody CreateLeaseRequest request,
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
    @Operation(summary = "Update an existing lease request transaction id")
    @PatchMapping("/{leaseId}/transaction/{transactionId}")
    public ResponseEntity<LeaseResponse> updateLeaseTransactionId(
            @PathVariable UUID leaseId,
            @PathVariable UUID transactionId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        LeaseResponse updatedLease = leaseService.updateLeaseTransactionId(
                leaseId,
                transactionId
        );

        return ResponseEntity.ok(updatedLease);
    }
}
