package com.rentmate.modules.maintenance.internal.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.rentmate.modules.maintenance.internal.model.Maintenance;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatus;

public interface MaintenanceRepository extends JpaRepository<Maintenance, UUID> {
    List<Maintenance> findByPropertyID(UUID propertyId);

    List<Maintenance> findByStatusName(MaintenanceStatus status);
}
