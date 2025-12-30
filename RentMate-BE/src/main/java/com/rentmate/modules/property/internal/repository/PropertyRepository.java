package com.rentmate.modules.property.internal.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.Status;
import com.rentmate.modules.property.internal.model.Type;

public interface PropertyRepository extends JpaRepository<Property, UUID> {
    List<Property> findByCity(String city);

    Optional<List<Property>> findByType(Type type);

    Optional<List<Property>> findByStatus(Status status);

    List<Property> findByLandlordID(UUID landlordID);

    List<Property> findByManagerID(UUID managerID);

    List<Property> findByLandlordIDAndStatus(UUID landlordID, Status status);

    List<Property> findByManagerIDAndStatus(UUID managerID, Status status);
}