package com.rentmate.modules.maintenance.controller;
import java.net.URI;
import java.util.List;
import java.util.UUID;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.maintenance.api.MaintenanceService;
import com.rentmate.modules.maintenance.dto.CreateMaintenanceRequest;
import com.rentmate.modules.maintenance.dto.MaintenanceResponse;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/maintenance")
@RequiredArgsConstructor
@Tag(name = "Maintenance Management")
@SecurityRequirement(name = "bearerAuth")
public class MaintenanceController {
    private final ProfileService profileService;
    private final MaintenanceService maintenanceService;

    @Operation(summary = "Create a new maintenance request")
    @PostMapping
    public ResponseEntity<MaintenanceResponse> createMaintenance(@Valid @RequestBody CreateMaintenanceRequest request,
                                                                Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        MaintenanceResponse createdMaintenance = maintenanceService.createMaintenance(
            request,
            currentUserId
        );
        
        return ResponseEntity
            .created(URI.create("/api/maintenance/" + createdMaintenance.getId()))
            .body(createdMaintenance);
    }

    @Operation(summary = "Get all maintenance requests of tenant by tenant ID")
    @GetMapping("/all-tenant-maintenance-requests/{tenantId}")
    public ResponseEntity<List<MaintenanceResponse>> getAllTenantMaintenanceRequests(
            @Parameter(description = "Tenant ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID tenantId) {
        List<MaintenanceResponse> maintenances = maintenanceService.getMaintenanceByTenantId(tenantId);
        return ResponseEntity.ok(maintenances);
    }

    @Operation(summary = "Get all maintenance requests of landlord by landlord ID")
    @GetMapping("/all-landlord-maintenance-requests/{landlordId}")
    public ResponseEntity<List<MaintenanceResponse>> getAllLandlordMaintenanceRequests(
            @Parameter(description = "Landlord ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID landlordId) {
        List<MaintenanceResponse> maintenances = maintenanceService.getMaintenanceByLandlordId(landlordId);
        return ResponseEntity.ok(maintenances);
    }

    @Operation(summary = "Get all maintenance requests of a property by property ID")
    @GetMapping("/all-property-maintenance-requests/{propertyId}")
    public ResponseEntity<List<MaintenanceResponse>> getAllPropertyMaintenanceRequests(
            @Parameter(description = "Property ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID propertyId) {
        List<MaintenanceResponse> maintenances = maintenanceService.getMaintenanceByPropertyId(propertyId);
        return ResponseEntity.ok(maintenances); 
    }

    @Operation(summary = "Handle complete maintenance request")
    @PutMapping("/complete-maintenance-request/{maintenanceId}")
    public ResponseEntity<MaintenanceResponse> handleCompleteMaintenanceRequest(
        Authentication authentication,
        @Parameter(description = "Maintenance ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
        @PathVariable UUID maintenanceId) {

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        MaintenanceResponse updatedMaintenance = maintenanceService.handleCompleteMaintenanceRequest(maintenanceId, "DONE", currentUserId);
        return ResponseEntity.ok(updatedMaintenance);
    }

    @Operation(summary = "Upload images for a maintenance request (max 5 images total)")
    @PostMapping(value = "/{maintenanceId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MaintenanceResponse> uploadMaintenanceImages(
        @PathVariable UUID maintenanceId,
        @Parameter(description = "Image files to upload", required = true,
                    content = @Content(mediaType = MediaType.APPLICATION_OCTET_STREAM_VALUE, 
                    schema = @Schema(type = "string", format = "binary")))
            @RequestParam("files") List<MultipartFile> files,
        Authentication authentication) {

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        
        UUID currentUserId = currentUser.getUserId();

        MaintenanceResponse updatedMaintenance = maintenanceService.uploadMaintenanceImage(
            maintenanceId, files, currentUserId);
        return ResponseEntity.ok(updatedMaintenance);
    }

    @Operation(summary = "Update a specific maintenance image")
    @PutMapping(value = "/{maintenanceId}/images/{imageId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MaintenanceResponse> updateMaintenanceImage(
            @PathVariable UUID maintenanceId,
            @PathVariable UUID imageId,
            @Parameter(description = "Image file to upload", required = true,
                       content = @Content(mediaType = MediaType.APPLICATION_OCTET_STREAM_VALUE,
                                          schema = @Schema(type = "string", format = "binary")))
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }
        
        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        
        UUID currentUserId = currentUser.getUserId();
        
        MaintenanceResponse maintenanceResponse = maintenanceService.updateMaintenanceImage(
                maintenanceId, imageId, file, currentUserId);
        
        return ResponseEntity.ok(maintenanceResponse);
    }

    @Operation(summary = "Delete a specific maintenance image", 
                description = "Deletes a maintenance image by ID. The file will be removed from storage and " +
                             "remaining images will be reordered sequentially. Only the landlord or manager can delete images.")
    @DeleteMapping("/{maintenanceId}/images/{imageId}")
    public ResponseEntity<MaintenanceResponse> deleteMaintenanceImage(
            @Parameter(description = "Maintenance ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID maintenanceId,
            @Parameter(description = "Image ID to delete", required = true, example = "660e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID imageId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }
        
        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        
        UUID currentUserId = currentUser.getUserId();
        
        MaintenanceResponse maintenanceResponse = maintenanceService.deleteMaintenanceImage(
                maintenanceId, imageId, currentUserId);
        
        return ResponseEntity.ok(maintenanceResponse);
    }
}