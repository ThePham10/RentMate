package com.rentmate.modules.property.controller;

import java.net.URI;
import java.util.List;
import java.util.Optional;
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
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.CreatePropertyRequest;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.Property;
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

        URI location = URI.create("/api/properties/" + createdProperty.getId());
        if (location != null) {
            return ResponseEntity
                    .created(location)
                    .body(createdProperty);
        }
        return ResponseEntity.ok(createdProperty);
    }

    @Operation(summary = "Get property by ID")
    @GetMapping("/properties/{propertyId}")
    public ResponseEntity<PropertyResponse> getPropertyById(
            @Parameter(description = "Property ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID propertyId) {
        PropertyResponse property = propertyService.getPropertyById(propertyId);
        return ResponseEntity.ok(property);
    }

    @Operation(summary = "Get all properties owned by the current landlord",
                description = "Returns all properties owned by the authenticated landlord. Only landlords can access this endpoint.")
    @GetMapping("/my-landlord-properties")
    public ResponseEntity<List<PropertyResponse>> getAllMyLandlordProperties(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        List<PropertyResponse> properties = propertyService.getAllPropertiesByLandlordId(currentUserId);
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get all properties owned by the current manager",
                description = "Returns all properties managed by the authenticated manager. Only managers can access this endpoint.")
    @GetMapping("/my-manager-properties")
    public ResponseEntity<List<PropertyResponse>> getAllMyManagerProperties(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        List<PropertyResponse> properties = propertyService.getAllPropertiesByManagerId(currentUserId);
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get all rented properties owned by the current landlord",
                description = "Returns all rented properties owned by the authenticated landlord. Only landlords can access this endpoint.")
    @GetMapping("/my-landlord-rented-properties")
    public ResponseEntity<List<PropertyResponse>> getAllRentedLandlordProperties(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        List<PropertyResponse> properties = propertyService.getAllRentedPropertiesByLandlordId(currentUserId, "RENTED");
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get all rented properties owned by the current manager",
                description = "Returns all rented properties owned by the authenticated manager. Only managers can access this endpoint.")
    @GetMapping("/my-manager-rented-properties")
    public ResponseEntity<List<PropertyResponse>> getAllRentedManagerProperties(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }

        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        UUID currentUserId = currentUser.getUserId();

        List<PropertyResponse> properties = propertyService.getAllRentedPropertiesByManagerId(currentUserId, "RENTED");
        return ResponseEntity.ok(properties);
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

    @Operation(
        summary = "Search properties on map with distance-based filtering",
        description = "Search for properties within a specified radius from a center point. " +
                     "Supports filtering by city, price range, and property type. " +
                     "Returns properties with valid coordinates within the search radius."
    )
    @GetMapping("/map/search")
    public ResponseEntity<List<PropertyResponse>> searchPropertiesOnMap(
            @Parameter(description = "Center latitude for search", required = true, example = "10.8231")
            @RequestParam Double latitude,
            @Parameter(description = "Center longitude for search", required = true, example = "106.6297")
            @RequestParam Double longitude,
            @Parameter(description = "Search radius in kilometers (default: 10km)", example = "5.0")
            @RequestParam(required = false) Double radiusKm,
            @Parameter(description = "Filter by city (optional)", example = "Ho Chi Minh City")
            @RequestParam(required = false) String city,
            @Parameter(description = "Minimum price filter (optional)", example = "3000000")
            @RequestParam(required = false) Long minPrice,
            @Parameter(description = "Maximum price filter (optional)", example = "10000000")
            @RequestParam(required = false) Long maxPrice,
            @Parameter(description = "Filter by property type (optional)", example = "APARTMENT")
            @RequestParam(required = false) String propertyType) {
        List<PropertyResponse> properties = propertyService.searchPropertiesOnMap(
            latitude, longitude, radiusKm, city, minPrice, maxPrice, propertyType);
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
        description = "Update description, price, and title."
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
    @PostMapping(value = "/{propertyId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PropertyResponse> uploadPropertyImages(
            @PathVariable UUID propertyId,
            @Parameter(description = "Image files to upload", required = true,
                       content = @Content(mediaType = MediaType.APPLICATION_OCTET_STREAM_VALUE, 
                                          schema = @Schema(type = "string", format = "binary")))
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
    @PutMapping(value = "/{propertyId}/images/{imageId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PropertyResponse> updatePropertyImage(
            @PathVariable UUID propertyId,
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
        
        PropertyResponse propertyResponse = propertyService.updatePropertyImage(
                propertyId, imageId, file, currentUserId);
        
        return ResponseEntity.ok(propertyResponse);
    }
    
    @Operation(summary = "Delete a specific property image", 
                description = "Deletes a property image by ID. The file will be removed from storage and " +
                             "remaining images will be reordered sequentially. Only the landlord or manager can delete images.")
    @DeleteMapping("/{propertyId}/images/{imageId}")
    public ResponseEntity<PropertyResponse> deletePropertyImage(
            @Parameter(description = "Property ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID propertyId,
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
        
        PropertyResponse propertyResponse = propertyService.deletePropertyImage(
                propertyId, imageId, currentUserId);
        
        return ResponseEntity.ok(propertyResponse);
    }

    @Operation(summary = "Add an amenity to a property",
                description = "Adds a single amenity to a property. Maximum 4 amenities per property. " +
                             "Only the landlord or manager can add amenities. " +
                             "Available amenities: WIFI, AIR_CONDITIONING, PARKING, GYM, POOL, ELEVATOR, SECURITY, FURNISHED, PET_FRIENDLY, BALCONY")
    @PostMapping("/{propertyId}/amenities/{amenityName}")
    public ResponseEntity<PropertyResponse> addAmenity(
            @Parameter(description = "Property ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID propertyId,
            @Parameter(description = "Amenity name", required = true, example = "WIFI",
                       schema = @Schema(allowableValues = {"WIFI", "AIR_CONDITIONING", "PARKING", "GYM", "POOL", 
                                                           "ELEVATOR", "SECURITY", "FURNISHED", "PET_FRIENDLY", "BALCONY"}))
            @PathVariable String amenityName,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }
        
        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        
        UUID currentUserId = currentUser.getUserId();
        
        PropertyResponse propertyResponse = propertyService.addAmenity(
                propertyId, amenityName, currentUserId);
        
        return ResponseEntity.ok(propertyResponse);
    }

    @Operation(summary = "Remove an amenity from a property",
                description = "Removes a single amenity from a property. Only the landlord or manager can remove amenities.")
    @DeleteMapping("/{propertyId}/amenities/{amenityName}")
    public ResponseEntity<PropertyResponse> removeAmenity(
            @Parameter(description = "Property ID", required = true, example = "550e8400-e29b-41d4-a716-446655440000")
            @PathVariable UUID propertyId,
            @Parameter(description = "Amenity name to remove", required = true, example = "WIFI")
            @PathVariable String amenityName,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Need authenticated user.");
        }
        
        String userEmail = authentication.getName();
        UserApiDto currentUser = profileService.findUserByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));
        
        UUID currentUserId = currentUser.getUserId();
        
        PropertyResponse propertyResponse = propertyService.removeAmenity(
                propertyId, amenityName, currentUserId);
        
        return ResponseEntity.ok(propertyResponse);
    }


    @Operation(summary= "Assign the property manager id to property")
    @PutMapping("/{propertyId}/manager/{managerId}")
    public ResponseEntity<PropertyResponse> updateManagerId(@PathVariable UUID propertyId, @PathVariable UUID managerId) {
        PropertyResponse propertyResponse = propertyService.updatePropertyManagerId(propertyId, managerId);
        return ResponseEntity.ok(propertyResponse);
    }
}
