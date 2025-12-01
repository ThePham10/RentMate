package com.rentmate.modules.property.internal.repository;

import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.PropertyImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PropertyImageRepository extends JpaRepository<PropertyImage, UUID> {
    List<PropertyImage> findByPropertyOrderByDisplayOrderAsc(Property property);
    
    Optional<PropertyImage> findByIdAndProperty(UUID imageId, Property property);
    
    long countByProperty(Property property);
}

