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
import org.springframework.web.multipart.MultipartFile;
import com.rentmate.modules.property.dto.CreatePropertyRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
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

    @Operation(
        summary = "Create a new property",
        description = "Creates a new property listing. " +
                     "**Address Format:** Address must be provided in Vietnam format: " +
                     "'{streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam'. " +
                     "Example: '1014 Pham Van Dong, Hiep Binh Chanh, Thu Duc, Ho Chi Minh City, Vietnam'. " +
                     "Street number is optional, but all other fields (streetName, ward, district, city) are required. " +
                     "**Address Validation:** The address will be automatically validated using Mapbox API. " +
                     "The system will verify that the address exists in Vietnam, extract accurate coordinates, " +
                     "and normalize the address format. If the address cannot be found or validated, the request will fail. " +
                     "**Price Validation:** Minimum price is 1,000,000 VND. " +
                     "**Amenities:** Maximum 4 amenities per property. " +
                     "**Authorization:** Only users with ROLE_LANDLORD or ROLE_PROPERTY_MANAGER can create properties."
    )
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

    @Operation(summary = "Get all properties by city")
    @GetMapping("/all-properties/{city}")
    public ResponseEntity<List<PropertyResponse>> getAllPropertiesByCity(@PathVariable String city) {
        List<PropertyResponse> properties = propertyService.getAllPropertiesByCity(city);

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

    @Operation(
        summary = "Update property by ID",
        description = "Updates an existing property. Only provided fields will be updated. " +
                     "**Address Format:** If updating address, provide all components in Vietnam format: " +
                     "'{streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam'. " +
                     "Example: '1014 Pham Van Dong, Hiep Binh Chanh, Thu Duc, Ho Chi Minh City, Vietnam'. " +
                     "If any address component is provided, all required fields (streetName, ward, district, city) must be provided. " +
                     "**Address Validation:** The address will be re-validated using Mapbox API. " +
                     "The system will verify that the new address exists in Vietnam, extract accurate coordinates, " +
                     "and normalize the address format. If the address cannot be found or validated, the update will fail. " +
                     "**Price Validation:** If price is updated, minimum price is 1,000,000 VND. " +
                     "**Amenities:** If amenities are provided, all existing amenities will be replaced with the new list (maximum 4). " +
                     "**Authorization:** Only the property owner (landlord) or assigned manager can update the property."
    )
    @PutMapping("/{propertyId}")
    public ResponseEntity<PropertyResponse> updateProperty(
            @Parameter(description = "Property ID to update", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID propertyId, 
            @RequestBody UpdatePropertyRequest propertyRequest) {
        PropertyResponse propertyResponse = propertyService.updateProperty(propertyId, propertyRequest);
        return ResponseEntity.ok(propertyResponse);
    }

    @Operation(summary = "Delete property by ID")
    @DeleteMapping("/{propertyId}")
    public ResponseEntity<String> deleteProperty(@PathVariable UUID propertyId) {
        propertyService.deleteProperty(propertyId);
        return ResponseEntity.ok("Property has been deleted successfully.");
    }
    
    @Operation(summary = "Upload images for a property (max 5 images total)")
    @PostMapping("/{propertyId}/images")
    public ResponseEntity<PropertyResponse> uploadPropertyImages(
            @PathVariable UUID propertyId,
            @RequestParam("files") List<MultipartFile> files,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }
        
        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        
        UUID currentUserId = currentUser.getUserId();
        
        PropertyResponse propertyResponse = propertyService.uploadPropertyImages(
                propertyId, files, currentUserId);
        
        return ResponseEntity.ok(propertyResponse);
    }
    
    @Operation(summary = "Update a specific property image")
    @PutMapping("/{propertyId}/images/{imageId}")
    public ResponseEntity<PropertyResponse> updatePropertyImage(
            @PathVariable UUID propertyId,
            @PathVariable UUID imageId,
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }
        
        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        
        UUID currentUserId = currentUser.getUserId();
        
        PropertyResponse propertyResponse = propertyService.updatePropertyImage(
                propertyId, imageId, file, currentUserId);
        
        return ResponseEntity.ok(propertyResponse);
    }
    
    @Operation(summary = "Delete a specific property image")
    @DeleteMapping("/{propertyId}/images/{imageId}")
    public ResponseEntity<PropertyResponse> deletePropertyImage(
            @PathVariable UUID propertyId,
            @PathVariable UUID imageId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }
        
        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        
        UUID currentUserId = currentUser.getUserId();
        
        PropertyResponse propertyResponse = propertyService.deletePropertyImage(
                propertyId, imageId, currentUserId);
        
        return ResponseEntity.ok(propertyResponse);
    }
}
