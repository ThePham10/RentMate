package com.rentmate.modules.property.internal.services;

import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.mapbox.MapboxService;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.CreatePropertyRequest;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.Amenity;
import com.rentmate.modules.property.internal.model.AmenityName;
import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.PropertyAmenity;
import com.rentmate.modules.property.internal.model.PropertyImage;
import com.rentmate.modules.property.internal.model.Status;
import com.rentmate.modules.property.internal.model.StatusName;
import com.rentmate.modules.property.internal.model.Type;
import com.rentmate.modules.property.internal.model.TypeName;
import com.rentmate.modules.property.internal.repository.AmenityRepository;
import com.rentmate.modules.property.internal.repository.PropertyAmenityRepository;
import com.rentmate.modules.property.internal.repository.PropertyImageRepository;
import com.rentmate.modules.property.internal.repository.PropertyRepository;
import com.rentmate.modules.property.internal.repository.StatusRepository;
import com.rentmate.modules.property.internal.repository.TypeRepository;
import com.rentmate.modules.user.api.ProfileService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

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
                        "Type ", "name", createPropertyRequest.getType()));

        Status statusEntity = statusRepository.findByName(StatusName.NOT_RENTED)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Status", "name", StatusName.NOT_RENTED.name()));

        String fullAddress = buildVietnamAddress(
                createPropertyRequest.getStreetNumber(),
                createPropertyRequest.getStreetName(),
                createPropertyRequest.getWard(),
                createPropertyRequest.getDistrict(),
                createPropertyRequest.getCity());

        Map<String, Object> mapboxResult = mapboxService.validateAndGeocodeAddress(fullAddress, true);

        String validatedAddress = mapboxResult.get("address").toString();
        String validatedCity = mapboxResult.containsKey("city")
                ? mapboxResult.get("city").toString()
                : createPropertyRequest.getCity();

        Property newProperty = new Property();
        newProperty.setTitle(createPropertyRequest.getTitle());
        newProperty.setDescription(createPropertyRequest.getDescription());
        newProperty.setAddress(validatedAddress);
        newProperty.setStreetNumber(createPropertyRequest.getStreetNumber());
        newProperty.setStreetName(createPropertyRequest.getStreetName());
        newProperty.setWard(createPropertyRequest.getWard());
        newProperty.setDistrict(createPropertyRequest.getDistrict());
        newProperty.setCity(validatedCity);
        newProperty.setType(typeEntity);
        newProperty.setPrice(createPropertyRequest.getPrice());
        newProperty.setLandlordID(currentUserId);
        newProperty.setStatus(statusEntity);

        // If the creator is a Property Manager, also set them as the manager
        boolean isPropertyManager = profileService.userHasRole(currentUserId, "ROLE_PROPERTY_MANAGER");
        if (isPropertyManager) {
            newProperty.setManagerID(currentUserId);
        }

        if (mapboxResult.containsKey("latitude") && mapboxResult.containsKey("longitude")) {
            newProperty.setLatitude(((Number) mapboxResult.get("latitude")).doubleValue());
            newProperty.setLongitude(((Number) mapboxResult.get("longitude")).doubleValue());
        }

        Property savedProperty = propertyRepository.save(newProperty);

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
                        "Type '" + typeNameParameter + "' cannot be found."));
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
                        "Status '" + statusNameParameter + "' cannot be found."));

        return propertyRepository.findByStatus(status);
    }

    @Override
    public Long getPropertyPriceById(UUID propertyId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));
        return property.getPrice();
    }

    @Override
    @Transactional
    public PropertyResponse updateProperty(UUID propertyId, UpdatePropertyRequest propertyRequest) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        // Update title if provided
        if (propertyRequest.getTitle() != null) {
            if (propertyRequest.getTitle().isBlank()) {
                throw new IllegalStateException("Title cannot be empty.");
            }
            property.setTitle(propertyRequest.getTitle());
        }

        // Update description if provided
        if (propertyRequest.getDescription() != null) {
            property.setDescription(propertyRequest.getDescription());
        }

        // Update price if provided
        if (propertyRequest.getPrice() != null) {
            if (propertyRequest.getPrice() < 1000000) {
                throw new IllegalStateException("Price must be at least 1,000,000 VND");
            }
            property.setPrice(propertyRequest.getPrice());
        }

        property.setUpdatedAt(Instant.now());

        Property updatedProperty = propertyRepository.save(property);
        return PropertyResponse
                .fromProperty(propertyRepository.findById(updatedProperty.getId()).orElse(updatedProperty));
    }

    @Override
    public void deleteProperty(UUID propertyId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        if (property != null) {
            propertyRepository.delete(property);
        }
    }

    @Override
    @Transactional
    public PropertyResponse uploadPropertyImages(UUID propertyId, List<MultipartFile> files, UUID currentUserId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        if (!property.getLandlordID().equals(currentUserId) &&
                (property.getManagerID() == null || !property.getManagerID().equals(currentUserId))) {
            throw new IllegalStateException("Only the landlord or manager can upload images for this property.");
        }

        long currentImageCount = propertyImageRepository.countByProperty(property);
        int remainingSlots = (int) (5 - currentImageCount);

        if (remainingSlots <= 0) {
            throw new IllegalStateException("Property already has maximum 5 images. Please delete an image first.");
        }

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

        if (!property.getLandlordID().equals(currentUserId) &&
                (property.getManagerID() == null || !property.getManagerID().equals(currentUserId))) {
            throw new IllegalStateException("Only the landlord or manager can update images for this property.");
        }

        PropertyImage propertyImage = propertyImageRepository.findByIdAndProperty(imageId, property)
                .orElseThrow(
                        () -> new IllegalStateException("Image with id " + imageId + " not found for this property."));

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

        if (!property.getLandlordID().equals(currentUserId) &&
                (property.getManagerID() == null || !property.getManagerID().equals(currentUserId))) {
            throw new IllegalStateException("Only the landlord or manager can delete images for this property.");
        }

        PropertyImage propertyImage = propertyImageRepository.findByIdAndProperty(imageId, property)
                .orElseThrow(
                        () -> new IllegalStateException("Image with id " + imageId + " not found for this property."));

        // Delete the file from Cloudinary storage
        try {
            fileStorageService.deleteFile(propertyImage.getImageUrl());
        } catch (IOException e) {
            log.error("Failed to delete image file from storage: {}", propertyImage.getImageUrl(), e);
            // Continue with database deletion even if storage deletion fails
        }

        // Delete the image from database
        propertyImageRepository.delete(propertyImage);

        // Reorder remaining images to fill the gap
        List<PropertyImage> remainingImages = propertyImageRepository
                .findByPropertyOrderByDisplayOrderAsc(property);

        // Update display orders to be sequential starting from 0
        for (int i = 0; i < remainingImages.size(); i++) {
            PropertyImage img = remainingImages.get(i);
            if (!img.getDisplayOrder().equals(i)) {
                img.setDisplayOrder(i);
                propertyImageRepository.save(img);
            }
        }

        return PropertyResponse.fromProperty(propertyRepository.findById(propertyId).orElse(property));
    }

    private String buildVietnamAddress(String streetNumber, String streetName, String ward, String district,
            String city) {
        String streetNum = (streetNumber != null && !streetNumber.isBlank()) ? streetNumber.trim() : "";
        String street = streetName != null ? streetName.trim() : "";
        String w = ward != null ? ward.trim() : "";
        String d = district != null ? district.trim() : "";
        String c = city != null ? city.trim() : "";

        String streetPart = streetNum.isEmpty()
                ? street
                : String.format("%s %s", streetNum, street);

        return String.format("%s, %s, %s, %s, Vietnam", streetPart, w, d, c);
    }

    @Override
    @Transactional
    public PropertyResponse addAmenity(UUID propertyId, String amenityName, UUID currentUserId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        // Check authorization
        if (!property.getLandlordID().equals(currentUserId) &&
                (property.getManagerID() == null || !property.getManagerID().equals(currentUserId))) {
            throw new IllegalStateException("Only the landlord or manager can add amenities for this property.");
        }

        // Check if property already has maximum 4 amenities
        long currentAmenityCount = propertyAmenityRepository.countByProperty(property);
        if (currentAmenityCount >= 4) {
            throw new IllegalStateException(
                    "Property already has maximum 4 amenities. Please remove an amenity first.");
        }

        // Validate and convert amenity name
        AmenityName amenityNameEnum;
        try {
            amenityNameEnum = AmenityName.valueOf(amenityName.toUpperCase().trim());
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Invalid amenity name: " + amenityName +
                    ". Available amenities: WIFI, AIR_CONDITIONING, PARKING, GYM, POOL, ELEVATOR, SECURITY, FURNISHED, PET_FRIENDLY, BALCONY");
        }

        // Get or create amenity entity
        Amenity amenity = amenityRepository.findByName(amenityNameEnum)
                .orElseGet(() -> {
                    Amenity newAmenity = new Amenity();
                    newAmenity.setName(amenityNameEnum);
                    return amenityRepository.save(newAmenity);
                });

        // Check if amenity already exists for this property
        Optional<PropertyAmenity> existingPropertyAmenity = propertyAmenityRepository
                .findByPropertyAndAmenity(property, amenity);

        if (existingPropertyAmenity.isPresent()) {
            throw new IllegalStateException("Amenity '" + amenityName + "' already exists for this property.");
        }

        // Add the amenity
        PropertyAmenity propertyAmenity = new PropertyAmenity(property, amenity);
        propertyAmenityRepository.save(propertyAmenity);

        return PropertyResponse.fromProperty(propertyRepository.findById(propertyId).orElse(property));
    }

    @Override
    @Transactional
    public PropertyResponse removeAmenity(UUID propertyId, String amenityName, UUID currentUserId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        // Check authorization
        if (!property.getLandlordID().equals(currentUserId) &&
                (property.getManagerID() == null || !property.getManagerID().equals(currentUserId))) {
            throw new IllegalStateException("Only the landlord or manager can remove amenities for this property.");
        }

        // Validate and convert amenity name
        AmenityName amenityNameEnum;
        try {
            amenityNameEnum = AmenityName.valueOf(amenityName.toUpperCase().trim());
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Invalid amenity name: " + amenityName);
        }

        // Get amenity entity
        Amenity amenity = amenityRepository.findByName(amenityNameEnum)
                .orElseThrow(() -> new IllegalStateException("Amenity '" + amenityName + "' not found."));

        // Force load amenities collection to ensure it's initialized
        property.getAmenities().size();

        // Find the property amenity
        PropertyAmenity propertyAmenity = propertyAmenityRepository
                .findByPropertyAndAmenity(property, amenity)
                .orElseThrow(() -> new IllegalStateException(
                        "Amenity '" + amenityName + "' does not exist for this property."));

        // Remove from property's collection first (important for bidirectional
        // relationship)
        property.getAmenities().remove(propertyAmenity);
        propertyAmenity.setProperty(null);

        // Delete the property amenity
        propertyAmenityRepository.delete(propertyAmenity);

        // Save the property to ensure changes are persisted
        propertyRepository.save(property);

        // Fetch fresh property with updated amenities list
        Property updatedProperty = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        // Force load amenities to ensure they're refreshed from database
        updatedProperty.getAmenities().size();

        return PropertyResponse.fromProperty(updatedProperty);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PropertyResponse> getAllPropertiesByLandlordId(UUID landlordId) {
        // Verify user is a landlord
        boolean isLandlord = profileService.userHasRole(landlordId, "ROLE_LANDLORD");
        if (!isLandlord) {
            throw new IllegalStateException("User is not a landlord.");
        }

        List<Property> properties = propertyRepository.findByLandlordID(landlordId);

        return properties.stream()
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PropertyResponse> getAllPropertiesByManagerId(UUID managerId) {
        // Verify user is a manager
        boolean isManager = profileService.userHasRole(managerId, "ROLE_PROPERTY_MANAGER");
        if (!isManager) {
            throw new IllegalStateException("User is not a property manager.");
        }

        List<Property> properties = propertyRepository.findByManagerID(managerId);

        return properties.stream()
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    @Override
    @Transactional
    public List<PropertyResponse> getAllRentedPropertiesByLandlordId(UUID landlordId,
            String propertyStatusNameParameter) {
        // Verify user is a landlord
        boolean isLandlord = profileService.userHasRole(landlordId, "ROLE_LANDLORD");
        if (!isLandlord) {
            throw new IllegalStateException("User is not a landlord.");
        }

        StatusName statusName;
        try {
            statusName = StatusName.valueOf(propertyStatusNameParameter);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Status '" + propertyStatusNameParameter + "' not valid.");
        }

        Status status = statusRepository.findByName(statusName)
                .orElseThrow(() -> new IllegalStateException(
                        "Status '" + propertyStatusNameParameter + "' cannot be found."));

        List<Property> rentedProperties = propertyRepository.findByLandlordIDAndStatus(landlordId, status);

        return rentedProperties.stream()
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    @Override
    @Transactional
    public List<PropertyResponse> getAllRentedPropertiesByManagerId(UUID managerId,
            String propertyStatusNameParameter) {
        // Verify user is a manager
        boolean isManager = profileService.userHasRole(managerId, "ROLE_PROPERTY_MANAGER");
        if (!isManager) {
            throw new IllegalStateException("User is not a property manager.");
        }

        StatusName statusName;
        try {
            statusName = StatusName.valueOf(propertyStatusNameParameter);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Status '" + propertyStatusNameParameter + "' not valid.");
        }

        Status status = statusRepository.findByName(statusName)
                .orElseThrow(() -> new IllegalStateException(
                        "Status '" + propertyStatusNameParameter + "' cannot be found."));

        List<Property> rentedProperties = propertyRepository.findByManagerIDAndStatus(managerId, status);

        return rentedProperties.stream()
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PropertyResponse> searchPropertiesOnMap(Double latitude, Double longitude, Double radiusKm,
            String city, Long minPrice, Long maxPrice, String propertyType) {
        if (latitude == null || longitude == null) {
            throw new IllegalStateException("Latitude and longitude are required for map search");
        }

        // Default radius: 10km
        double radius = (radiusKm != null && radiusKm > 0) ? radiusKm : 10.0;

        // Get all properties (or filter by city if provided)
        List<Property> allProperties = (city != null && !city.isBlank())
                ? propertyRepository.findByCity(city)
                : propertyRepository.findAll();

        // Filter properties by distance, price, and type
        return allProperties.stream()
                .filter(property -> {
                    // Filter by coordinates (must have valid coordinates)
                    if (property.getLatitude() == null || property.getLongitude() == null) {
                        return false;
                    }

                    // Calculate distance using Haversine formula
                    double distance = calculateDistance(latitude, longitude,
                            property.getLatitude(), property.getLongitude());

                    // Filter by radius
                    if (distance > radius) {
                        return false;
                    }

                    // Filter by price
                    if (minPrice != null && property.getPrice() < minPrice) {
                        return false;
                    }
                    if (maxPrice != null && property.getPrice() > maxPrice) {
                        return false;
                    }

                    // Filter by property type
                    if (propertyType != null && !propertyType.isBlank()) {
                        try {
                            TypeName typeName = TypeName.valueOf(propertyType.toUpperCase());
                            if (!property.getType().getName().equals(typeName)) {
                                return false;
                            }
                        } catch (IllegalArgumentException e) {
                            // Invalid type, skip this filter
                        }
                    }

                    return true;
                })
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    /**
     * Calculate distance between two coordinates using Haversine formula
     * 
     * @param lat1 Latitude of first point
     * @param lon1 Longitude of first point
     * @param lat2 Latitude of second point
     * @param lon2 Longitude of second point
     * @return Distance in kilometers
     */
    private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth's radius in kilometers

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);

        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                        * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    }

    @Override
    public PropertyResponse updatePropertyManagerId(UUID propertyId, UUID managerId) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        property.setManagerID(managerId);
        propertyRepository.save(property);

        return PropertyResponse.fromProperty(property);
    }
}
