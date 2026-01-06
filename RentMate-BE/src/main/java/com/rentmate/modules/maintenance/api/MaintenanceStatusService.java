package com.rentmate.modules.maintenance.api;
import java.util.List;
import com.rentmate.modules.maintenance.dto.MaintenanceStatusResponse;

public interface MaintenanceStatusService {
    List<MaintenanceStatusResponse> getAllMaintenanceStatuses();
}
