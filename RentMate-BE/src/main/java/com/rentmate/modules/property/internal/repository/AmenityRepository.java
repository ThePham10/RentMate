package com.rentmate.modules.property.internal.repository;

import com.rentmate.modules.property.internal.model.Amenity;
import com.rentmate.modules.property.internal.model.AmenityName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AmenityRepository extends JpaRepository<Amenity, Integer> {
    Optional<Amenity> findByName(AmenityName name);
}

