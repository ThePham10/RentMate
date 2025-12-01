package com.rentmate.modules.property.internal.repository;

import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.PropertyAmenity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PropertyAmenityRepository extends JpaRepository<PropertyAmenity, Long> {
    List<PropertyAmenity> findByProperty(Property property);
    
    Optional<PropertyAmenity> findByPropertyAndAmenityId(Property property, Integer amenityId);
    
    long countByProperty(Property property);
}

