package com.rentmate.modules.maintenance.internal.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.rentmate.modules.maintenance.internal.model.Maintenance;
import com.rentmate.modules.maintenance.internal.model.MaintenanceImage;


public interface MaintenanceImageRepository extends JpaRepository<MaintenanceImage, UUID> {
    List<MaintenanceImage> findByMaintenanceOrderByDisplayOrderAsc(Maintenance maintenance);

    Optional<MaintenanceImage> findByIdAndMaintenance(UUID imageId, Maintenance maintenance);

    long countByMaintenance(Maintenance maintenance);
}
