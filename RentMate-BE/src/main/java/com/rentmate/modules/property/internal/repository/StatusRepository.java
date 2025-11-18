package com.rentmate.modules.property.internal.repository;

import com.rentmate.modules.property.internal.model.Status;
import com.rentmate.modules.property.internal.model.StatusName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StatusRepository extends JpaRepository<Status, Integer> {
    Optional<Status> findByName(StatusName name);
}
