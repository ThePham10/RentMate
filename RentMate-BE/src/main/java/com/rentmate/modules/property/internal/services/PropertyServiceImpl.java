package com.rentmate.modules.property.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.mapbox.MapboxService;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.CreatePropertyRequest;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.*;
import com.rentmate.modules.property.internal.repository.*;
import com.rentmate.modules.user.api.ProfileService;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PropertyServiceImpl implements PropertyService {

    private final PropertyRepository propertyRepository;
    private final TypeRepository typeRepository;
    private final StatusRepository statusRepository;
    private final ProfileService profileService;
    private final MapboxService mapboxService;
    private final AmenityRepository amenityRepository;
    private final PropertyAmenityRepository propertyAmenityRepository;
    private final PropertyImageRepository propertyImageRepository;
    private final FileStorageService fileStorageService;

    @Override
    @Transactional
    public PropertyResponse createProperty(CreatePropertyRequest createPropertyRequest, UUID currentUserId) {
        boolean canPost = profileService.userHasRole(currentUserId, "ROLE_LANDLORD") ||
                profileService.userHasRole(currentUserId, "ROLE_PROPERTY_MANAGER");
        if (!canPost) {
            throw new IllegalStateException("Just LANDLORD or MANAGER can post the property.");
        }

        // Validate price
        if (createPropertyRequest.getPrice() == null || createPropertyRequest.getPrice() < 1000000) {
            throw new IllegalStateException("Price must be at least 1,000,000 VND");
        }

        TypeName typeNameEnum = TypeName.valueOf(createPropertyRequest.getType().toUpperCase());
        Type typeEntity = typeRepository.findByName(typeNameEnum)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Type ", "name", createPropertyRequest.getType()
                ));

        Status statusEntity = statusRepository.findByName(StatusName.NOT_RENTED)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Status", "name", StatusName.NOT_RENTED.name()
                ));

        // Construct full address in Vietnam format: {streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam
        String fullAddress = buildVietnamAddress(
            createPropertyRequest.getStreetNumber(),
            createPropertyRequest.getStreetName(),
            createPropertyRequest.getWard(),
            createPropertyRequest.getDistrict(),
            createPropertyRequest.getCity()
        );
        
        log.debug("Constructed address for Mapbox: {}", fullAddress);
        log.debug("Address components - streetNumber: '{}', streetName: '{}', ward: '{}', district: '{}', city: '{}'",
            createPropertyRequest.getStreetNumber(),
            createPropertyRequest.getStreetName(),
            createPropertyRequest.getWard(),
            createPropertyRequest.getDistrict(),
            createPropertyRequest.getCity());
        
        // Validate and geocode address using Mapbox - MANDATORY strict validation
        // This will throw IllegalStateException if address is invalid, not found, or outside Vietnam
        Map<String, Object> mapboxResult = mapboxService.validateAndGeocodeAddress(fullAddress, true);
        
        // Extract validated address and city from Mapbox response
        // mapboxResult is guaranteed to be non-null and contain required fields due to strict validation
        String validatedAddress = mapboxResult.get("address").toString();
        String validatedCity = mapboxResult.containsKey("city") 
            ? mapboxResult.get("city").toString() 
            : createPropertyRequest.getCity(); // Fallback if city extraction fails

        Property newProperty = new Property();
        newProperty.setTitle(createPropertyRequest.getTitle());
        newProperty.setDescription(createPropertyRequest.getDescription());
        newProperty.setAddress(validatedAddress);
        newProperty.setCity(validatedCity);
        newProperty.setType(typeEntity);
        newProperty.setPrice(createPropertyRequest.getPrice());
        newProperty.setLandlordID(currentUserId);
        newProperty.setStatus(statusEntity);
        
        // Set coordinates from Mapbox
        if (mapboxResult.containsKey("latitude") && mapboxResult.containsKey("longitude")) {
            newProperty.setLatitude(((Number) mapboxResult.get("latitude")).doubleValue());
            newProperty.setLongitude(((Number) mapboxResult.get("longitude")).doubleValue());
        }

        Property savedProperty = propertyRepository.save(newProperty);
        
        // Add amenities if provided (max 4)
        if (createPropertyRequest.getAmenities() != null && !createPropertyRequest.getAmenities().isEmpty()) {
            List<String> amenitiesToAdd = createPropertyRequest.getAmenities().stream()
                .limit(4)
                .collect(Collectors.toList());
            
            for (String amenityName : amenitiesToAdd) {
                try {
                    AmenityName amenityNameEnum = AmenityName.valueOf(amenityName.toUpperCase());
                    Amenity amenity = amenityRepository.findByName(amenityNameEnum)
                        .orElseGet(() -> {
                            Amenity newAmenity = new Amenity();
                            newAmenity.setName(amenityNameEnum);
                            return amenityRepository.save(newAmenity);
                        });
                    
                    PropertyAmenity propertyAmenity = new PropertyAmenity(savedProperty, amenity);
                    propertyAmenityRepository.save(propertyAmenity);
                } catch (IllegalArgumentException e) {
                    // Skip invalid amenity names
                }
            }
        }

        return PropertyResponse.fromProperty(propertyRepository.findById(savedProperty.getId()).orElse(savedProperty));
    }

    @Override
    @Transactional(readOnly = true)
    public PropertyResponse getPropertyById(UUID propertyID) {
        Property property = propertyRepository.findById(propertyID)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyID + " does not exist."));
        
        // Load images and amenities
        property.getImages().size();
        property.getAmenities().size();

        return PropertyResponse.fromProperty(property);
    }

    @Override
    public List<PropertyResponse> getAllProperties() {
        return propertyRepository.findAll().stream()
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    @Override
    public List<PropertyResponse> getAllPropertiesByCity(String city) {
        if (city == null || city.isBlank()) {
            throw new IllegalStateException("Address search term cannot be null or empty.");
        }

        List<Property> properties = propertyRepository.findByCity(city);

        return properties.stream()
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    @Override
    public Optional<List<Property>> getAllPropertiesByType(String typeNameParameter) {
        TypeName typeName;
        try {
            typeName = TypeName.valueOf(typeNameParameter);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Role '" + typeNameParameter + "' not valid.");
        }

        Type type = typeRepository.findByName(typeName)
                .orElseThrow(() -> new IllegalStateException(
                        "Type '" + typeNameParameter + "' cannot be found."
                ));
        return propertyRepository.findByType(type);
    }

    @Override
    public Optional<List<Property>> getAllPropertiesByStatus(String statusNameParameter) {
        StatusName statusName;
        try {
            statusName = StatusName.valueOf(statusNameParameter);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Status '" + statusNameParameter + "' not valid.");
        }

        Status status = statusRepository.findByName(statusName)
                .orElseThrow(() -> new IllegalStateException(
                        "Status '" + statusNameParameter + "' cannot be found."
                ));

        return propertyRepository.findByStatus(status);
    }

    @Override
    @Transactional
    public PropertyResponse updateProperty(UUID propertyId, UpdatePropertyRequest propertyRequest) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        // Handle address updates - check if any address component is provided
        boolean hasAddressUpdate = propertyRequest.getStreetNumber() != null ||
                                   propertyRequest.getStreetName() != null ||
                                   propertyRequest.getWard() != null ||
                                   propertyRequest.getDistrict() != null ||
                                   propertyRequest.getCity() != null;
        
        if (hasAddressUpdate) {
            // For update, require all address components to be provided if any is provided
            // This ensures we can construct a complete address for Mapbox validation
            if (propertyRequest.getStreetName() == null || propertyRequest.getStreetName().isBlank()) {
                throw new IllegalStateException("Street name is required when updating address.");
            }
            if (propertyRequest.getWard() == null || propertyRequest.getWard().isBlank()) {
                throw new IllegalStateException("Ward is required when updating address.");
            }
            if (propertyRequest.getDistrict() == null || propertyRequest.getDistrict().isBlank()) {
                throw new IllegalStateException("District is required when updating address.");
            }
            if (propertyRequest.getCity() == null || propertyRequest.getCity().isBlank()) {
                throw new IllegalStateException("City is required when updating address.");
            }
            
            // Construct full address in Vietnam format
            String fullAddress = buildVietnamAddress(
                propertyRequest.getStreetNumber(),
                propertyRequest.getStreetName(),
                propertyRequest.getWard(),
                propertyRequest.getDistrict(),
                propertyRequest.getCity()
            );
            
            // Validate and geocode address using Mapbox - MANDATORY strict validation
            Map<String, Object> mapboxResult = mapboxService.validateAndGeocodeAddress(fullAddress, true);
            
            // Extract validated address and city from Mapbox response
            String validatedAddress = mapboxResult.get("address").toString();
            String validatedCity = mapboxResult.containsKey("city") 
                ? mapboxResult.get("city").toString() 
                : propertyRequest.getCity(); // Fallback if city extraction fails
            
            property.setAddress(validatedAddress);
            property.setCity(validatedCity);
            
            // Set coordinates from Mapbox
            if (mapboxResult.containsKey("latitude") && mapboxResult.containsKey("longitude")) {
                property.setLatitude(((Number) mapboxResult.get("latitude")).doubleValue());
                property.setLongitude(((Number) mapboxResult.get("longitude")).doubleValue());
            }
        }

        if (propertyRequest.getDescription() != null) {
            property.setDescription(propertyRequest.getDescription());
        }

        if (propertyRequest.getTitle() != null) {
            if (propertyRequest.getTitle().isBlank()) {
                throw new IllegalStateException("Title cannot be empty.");
            }
            property.setTitle(propertyRequest.getTitle());
        }

        if (propertyRequest.getLandlordID() != null) {
            property.setLandlordID(propertyRequest.getLandlordID());
        }

        if (propertyRequest.getManagerID() != null) {
            property.setManagerID(propertyRequest.getManagerID());
        }

        if (propertyRequest.getPrice() != null) {
            // Validate price
            if (propertyRequest.getPrice() < 1000000) {
                throw new IllegalStateException("Price must be at least 1,000,000 VND");
            }
            property.setPrice(propertyRequest.getPrice());
        }

        if (propertyRequest.getStatus() != null) {
            Status statusEntity = statusRepository.findByName(StatusName.valueOf(propertyRequest.getStatus()))
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Status", "name", StatusName.NOT_RENTED.name()
                    ));
            property.setStatus(statusEntity);
        }
        
        // Update amenities if provided (max 4)
        if (propertyRequest.getAmenities() != null) {
            // Remove existing amenities
            List<PropertyAmenity> existingAmenities = propertyAmenityRepository.findByProperty(property);
            propertyAmenityRepository.deleteAll(existingAmenities);
            
            // Add new amenities
            List<String> amenitiesToAdd = propertyRequest.getAmenities().stream()
                .limit(4)
                .collect(Collectors.toList());
            
            for (String amenityName : amenitiesToAdd) {
                try {
                    AmenityName amenityNameEnum = AmenityName.valueOf(amenityName.toUpperCase());
                    Amenity amenity = amenityRepository.findByName(amenityNameEnum)
                        .orElseGet(() -> {
                            Amenity newAmenity = new Amenity();
                            newAmenity.setName(amenityNameEnum);
                            return amenityRepository.save(newAmenity);
                        });
                    
                    PropertyAmenity propertyAmenity = new PropertyAmenity(property, amenity);
                    propertyAmenityRepository.save(propertyAmenity);
                } catch (IllegalArgumentException e) {
                    // Skip invalid amenity names
                }
            }
        }

        property.setUpdatedAt(Instant.now());

        Property updatedProperty = propertyRepository.save(property);
        return PropertyResponse.fromProperty(propertyRepository.findById(updatedProperty.getId()).orElse(updatedProperty));
    }

    @Override
    public void deleteProperty(UUID propertyId) {
        Property property = propertyRepository.findById(propertyId)
                        .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        propertyRepository.delete(property);
    }
    
    @Override
    @Transactional
    public PropertyResponse uploadPropertyImages(UUID propertyId, List<MultipartFile> files, UUID currentUserId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));
        
        // Check if user is the landlord or manager
        if (!property.getLandlordID().equals(currentUserId) && 
            (property.getManagerID() == null || !property.getManagerID().equals(currentUserId))) {
            throw new IllegalStateException("Only the landlord or manager can upload images for this property.");
        }
        
        // Check current image count
        long currentImageCount = propertyImageRepository.countByProperty(property);
        int remainingSlots = (int) (5 - currentImageCount);
        
        if (remainingSlots <= 0) {
            throw new IllegalStateException("Property already has maximum 5 images. Please delete an image first.");
        }
        
        // Limit files to remaining slots
        List<MultipartFile> filesToUpload = files.stream()
            .limit(remainingSlots)
            .collect(Collectors.toList());
        
        try {
            List<String> imageUrls = fileStorageService.uploadFiles(filesToUpload, "properties/" + propertyId);
            
            int startOrder = (int) currentImageCount;
            for (int i = 0; i < imageUrls.size(); i++) {
                PropertyImage propertyImage = new PropertyImage();
                propertyImage.setProperty(property);
                propertyImage.setImageUrl(imageUrls.get(i));
                propertyImage.setDisplayOrder(startOrder + i);
                propertyImageRepository.save(propertyImage);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Failed to upload images: " + e.getMessage());
        }
        
        return PropertyResponse.fromProperty(propertyRepository.findById(propertyId).orElse(property));
    }
    
    @Override
    @Transactional
    public PropertyResponse updatePropertyImage(UUID propertyId, UUID imageId, MultipartFile file, UUID currentUserId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));
        
        // Check if user is the landlord or manager
        if (!property.getLandlordID().equals(currentUserId) && 
            (property.getManagerID() == null || !property.getManagerID().equals(currentUserId))) {
            throw new IllegalStateException("Only the landlord or manager can update images for this property.");
        }
        
        PropertyImage propertyImage = propertyImageRepository.findByIdAndProperty(imageId, property)
                .orElseThrow(() -> new IllegalStateException("Image with id " + imageId + " not found for this property."));
        
        try {
            String newImageUrl = fileStorageService.uploadFile(file, "properties/" + propertyId);
            propertyImage.setImageUrl(newImageUrl);
            propertyImageRepository.save(propertyImage);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to update image: " + e.getMessage());
        }
        
        return PropertyResponse.fromProperty(propertyRepository.findById(propertyId).orElse(property));
    }
    
    @Override
    @Transactional
    public PropertyResponse deletePropertyImage(UUID propertyId, UUID imageId, UUID currentUserId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));
        
        // Check if user is the landlord or manager
        if (!property.getLandlordID().equals(currentUserId) && 
            (property.getManagerID() == null || !property.getManagerID().equals(currentUserId))) {
            throw new IllegalStateException("Only the landlord or manager can delete images for this property.");
        }
        
        PropertyImage propertyImage = propertyImageRepository.findByIdAndProperty(imageId, property)
                .orElseThrow(() -> new IllegalStateException("Image with id " + imageId + " not found for this property."));
        
        propertyImageRepository.delete(propertyImage);
        
        return PropertyResponse.fromProperty(propertyRepository.findById(propertyId).orElse(property));
    }
    
    /**
     * Build Vietnam address format: {streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam
     * Example: "1014 Pham Van Dong, Hiep Binh Chanh, Thu Duc, Ho Chi Minh City, Vietnam"
     * 
     * @param streetNumber Optional street number (can be null or empty)
     * @param streetName Required street name
     * @param ward Required ward name (Phường)
     * @param district Required district name (Quận/Huyện)
     * @param city Required city name (Thành phố)
     * @return Formatted address string for Mapbox validation
     */
    private String buildVietnamAddress(String streetNumber, String streetName, String ward, String district, String city) {
        // Trim all inputs
        String streetNum = (streetNumber != null && !streetNumber.isBlank()) ? streetNumber.trim() : "";
        String street = streetName != null ? streetName.trim() : "";
        String w = ward != null ? ward.trim() : "";
        String d = district != null ? district.trim() : "";
        String c = city != null ? city.trim() : "";
        
        // Build address: if streetNumber exists, use "{num} {street}", otherwise just "{street}"
        String streetPart = streetNum.isEmpty() 
            ? street 
            : String.format("%s %s", streetNum, street);
        
        // Use String.format to combine address components exactly as Mapbox expects
        // Format: "{streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam"
        String fullAddress = String.format(
            "%s, %s, %s, %s, Vietnam",
            streetPart,
            w,
            d,
            c
        );
        
        log.debug("Built Vietnam address: '{}' from components: streetNumber='{}', streetName='{}', ward='{}', district='{}', city='{}'",
            fullAddress, streetNumber, streetName, ward, district, city);
        
        return fullAddress;
    }
}
