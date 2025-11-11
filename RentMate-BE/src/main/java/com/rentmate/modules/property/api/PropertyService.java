package com.rentmate.modules.property.api;

import com.rentmate.modules.property.dto.PropertyResponse;

import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.dto.CreatePropertyRequest;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PropertyService {
    
    // The
    PropertyResponse createProperty(CreatePropertyRequest createPropertyRequest, UUID currentUserId);

    PropertyResponse getPropertyById(UUID id);

    List<PropertyResponse> getAllProperties();

    List<PropertyResponse> getAllPropertiesByAddress(String address);

    // Hoang
    Optional<List<Property>> getAllPropertiesByType(String typeNameParameter);

    Optional<List<Property>> getAllPropertiesByStatus(String statusNameParameter);

    PropertyResponse updateProperty(UUID propertyId, UpdatePropertyRequest propertyRequest) ;

    void deleteProperty(UUID propertyId);
} 