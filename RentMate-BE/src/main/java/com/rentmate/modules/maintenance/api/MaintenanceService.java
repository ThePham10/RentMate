package com.rentmate.modules.maintenance.api;
import java.util.List;
import java.util.UUID;

import com.rentmate.modules.maintenance.dto.CreateMaintenanceRequest;
import com.rentmate.modules.maintenance.dto.MaintenanceResponse;

public interface MaintenanceService {
    MaintenanceResponse createMaintenance(CreateMaintenanceRequest request, UUID currentUserId);

    List<MaintenanceResponse> getMaintenanceByTenantId(UUID tenantId);

    List<MaintenanceResponse> getMaintenanceByLandlordId(UUID landlordId);

    List<MaintenanceResponse> getMaintenanceByPropertyId(UUID propertyId);

    MaintenanceResponse handleCompleteMaintenanceRequest(UUID maintenanceId, String statusName, UUID userId);
}
