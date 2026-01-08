package com.rentmate.modules.maintenance.dto;

import com.rentmate.modules.maintenance.internal.model.MaintenanceStatus;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MaintenanceStatusResponse {
    private Integer id;
    private String name;

    public static MaintenanceStatusResponse fromStatus (MaintenanceStatus maintenanceStatus) {
        return new MaintenanceStatusResponse(maintenanceStatus.getId(), maintenanceStatus.getName().name());
    }
}