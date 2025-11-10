package com.rentmate.modules.property.api;

import com.rentmate.modules.property.dto.PropertyResponse;

import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.Property;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PropertyService {
    
    // The
    void createProperty();

    void getPropertyById(UUID propertyID);

    void getAllProperties();

    void getAllPropertiesByAddress(String address);

    // Hoang
    Optional<List<Property>> getAllPropertiesByType(String typeNameParameter);

    Optional<List<Property>> getAllPropertiesByStatus(String statusNameParameter);

    PropertyResponse updateProperty(UUID propertyId, UpdatePropertyRequest propertyRequest) ;

    void deleteProperty(UUID propertyId);
} 