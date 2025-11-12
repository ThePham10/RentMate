package com.rentmate.modules.property.controller;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.rentmate.modules.property.dto.CreatePropertyRequest;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.security.core.Authentication;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/property")
@RequiredArgsConstructor
@Tag(name = "Property Management")
@SecurityRequirement(name = "bearerAuth")
public class PropertyController {
    private final PropertyService propertyService;
    private final ProfileService profileService;

    @Operation(summary = "Create a new property")
    @PostMapping
    public ResponseEntity<PropertyResponse> createProperty(@Valid @RequestBody CreatePropertyRequest request,
                                                           Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        PropertyResponse createdProperty = propertyService.createProperty(
                request,
                currentUserId
        );

        return ResponseEntity
                .created(URI.create("/api/properties/" + createdProperty.getId()))
                .body(createdProperty);
    }

    @Operation(summary = "Get property by ID")
    @GetMapping("/properties/id={propertyId}")
    public ResponseEntity<PropertyResponse> getPropertyById(@PathVariable UUID propertyId) {
        PropertyResponse property = propertyService.getPropertyById(propertyId);
        return ResponseEntity.ok(property);
    }

    @Operation(summary = "Get all properties")
    @GetMapping("/all-properties")
    public ResponseEntity<List<PropertyResponse>> getAllProperties() {
        List<PropertyResponse> properties = propertyService.getAllProperties();
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get all properties by address")
    @GetMapping("/all-properties/{address}")
    public ResponseEntity<List<PropertyResponse>> getAllPropertiesByAddress(@PathVariable String address) {
        List<PropertyResponse> properties = propertyService.getAllPropertiesByAddress(address);

        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get all properties by type")
    @GetMapping("/type/{typeName}")
    public ResponseEntity<Optional<List<Property>>> getAllPropertiesByType(@PathVariable String typeName) {
        Optional<List<Property>> properties = propertyService.getAllPropertiesByType(typeName);

        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get all properties by status")
    @GetMapping("/status/{statusName}")
    public ResponseEntity<Optional<List<Property>>> getAllPropertiesByStatus(@PathVariable String statusName) {
        Optional<List<Property>> properties = propertyService.getAllPropertiesByStatus(statusName);
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Update property by ID")
    @PutMapping("/id={propertyId}")
    public ResponseEntity<PropertyResponse> updateProperty(@PathVariable UUID propertyId, @RequestBody UpdatePropertyRequest propertyRequest) {
        PropertyResponse propertyResponse = propertyService.updateProperty(propertyId, propertyRequest);
        return ResponseEntity.ok(propertyResponse);
    }

    @Operation(summary = "Delete property by ID")
    @DeleteMapping("/id={propertyId}")
    public ResponseEntity<String> deleteProperty(@PathVariable UUID propertyId) {
        propertyService.deleteProperty(propertyId);
        return ResponseEntity.ok("Property has been deleted successfully.");
    }
}
