package com.rentmate.modules.maintenance.internal.repository;

import com.rentmate.modules.maintenance.internal.model.MaintenanceStatus;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatusName;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface MaintenanceStatusRepository extends JpaRepository<MaintenanceStatus, Integer> {
    Optional<MaintenanceStatus> findByName(MaintenanceStatusName name);
}
