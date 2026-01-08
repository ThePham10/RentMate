package com.rentmate.modules.property.api;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.web.multipart.MultipartFile;

import com.rentmate.modules.property.dto.CreatePropertyRequest;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.Property;

public interface PropertyService {

    PropertyResponse createProperty(CreatePropertyRequest createPropertyRequest, UUID currentUserId);

    PropertyResponse getPropertyById(UUID id);

    List<PropertyResponse> getAllProperties();

    List<PropertyResponse> getAllPropertiesByCity(String city);

    Optional<List<Property>> getAllPropertiesByType(String typeNameParameter);

    Optional<List<Property>> getAllPropertiesByStatus(String statusNameParameter);

    Long getPropertyPriceById(UUID propertyId);

    PropertyResponse updateProperty(UUID propertyId, UpdatePropertyRequest propertyRequest);

    void deleteProperty(UUID propertyId);

    PropertyResponse uploadPropertyImages(UUID propertyId, List<MultipartFile> files,
            UUID currentUserId);

    PropertyResponse updatePropertyImage(UUID propertyId, UUID imageId, MultipartFile file, UUID currentUserId);

    PropertyResponse deletePropertyImage(UUID propertyId, UUID imageId, UUID currentUserId);

    PropertyResponse addAmenity(UUID propertyId, String amenityName, UUID currentUserId);

    PropertyResponse removeAmenity(UUID propertyId, String amenityName, UUID currentUserId);

    List<PropertyResponse> getAllPropertiesByLandlordId(UUID landlordId);

    List<PropertyResponse> getAllPropertiesByManagerId(UUID managerId);

    List<PropertyResponse> getAllRentedPropertiesByLandlordId(UUID landlordId, String propertyStatusNameParameter);

    List<PropertyResponse> getAllRentedPropertiesByManagerId(UUID managerId, String propertyStatusNameParameter);
    
    PropertyResponse updatePropertyManagerId(UUID propertyId, UUID managerId);
    
    /**
     * Search properties on a map with distance-based filtering
     * @param latitude Center latitude for search
     * @param longitude Center longitude for search
     * @param radiusKm Search radius in kilometers (optional, default: 10km)
     * @param city Filter by city (optional)
     * @param minPrice Minimum price filter (optional)
     * @param maxPrice Maximum price filter (optional)
     * @param propertyType Filter by property type (optional)
     * @return List of properties within the specified radius
     */
    List<PropertyResponse> searchPropertiesOnMap(Double latitude, Double longitude, Double radiusKm, 
                                                 String city, Long minPrice, Long maxPrice, String propertyType);
}