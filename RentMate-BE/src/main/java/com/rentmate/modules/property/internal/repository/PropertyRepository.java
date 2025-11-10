package com.rentmate.modules.property.internal.repository;

import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.Status;
import com.rentmate.modules.property.internal.model.Type;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, UUID> {
    Optional<Property> findById(UUID id);

    List<Property> findByAddressContainingIgnoreCase(String address);

    Optional<List<Property>> findByType(Type type);

    Optional<List<Property>> findByStatus(Status status);
}