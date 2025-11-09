package com.rentmate.modules.property.internal.repository;

import com.rentmate.modules.property.internal.model.Property;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, UUID> {
    Optional<Property> findById(UUID id);
    Optional<List<Property>> findByAddress(String address);
    
}