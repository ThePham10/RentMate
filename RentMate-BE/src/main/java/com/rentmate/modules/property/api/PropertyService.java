package com.rentmate.modules.property.api;

import java.util.UUID;

public interface PropertyService {
    
    // The
    void createProperty();

    void getPropertyById(UUID propertyID);

    void getAllProperties();

    void getAllPropertiesByAddress(String address);

    // Hoang
    void getAllPropertiesByType(String typeName);

    void getAllPropertiesByStatus(String statusName);

    void updateProperty();

    void deleteProperty();
} 