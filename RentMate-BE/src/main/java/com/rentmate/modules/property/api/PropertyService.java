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

    PropertyResponse updatePropertyImage(UUID propertyId, UUID imageId,
            org.springframework.web.multipart.MultipartFile file, UUID currentUserId);

    PropertyResponse deletePropertyImage(UUID propertyId, UUID imageId, UUID currentUserId);

    PropertyResponse addAmenity(UUID propertyId, String amenityName, UUID currentUserId);

    PropertyResponse removeAmenity(UUID propertyId, String amenityName, UUID currentUserId);

    List<PropertyResponse> getAllPropertiesByLandlordId(UUID landlordId);

    PropertyResponse updatePropertyManagerId(UUID propertyId, UUID managerId); 
}