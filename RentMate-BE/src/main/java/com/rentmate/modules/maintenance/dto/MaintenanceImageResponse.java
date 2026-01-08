package com.rentmate.modules.maintenance.dto;
import com.rentmate.modules.maintenance.internal.model.MaintenanceImage;
import java.util.UUID;

import lombok.Data;

@Data
public class MaintenanceImageResponse {
    private UUID id;
    private String url;
    private Integer displayOrder;

    public static MaintenanceImageResponse fromEntity(MaintenanceImage maintenanceImage) {
        MaintenanceImageResponse dto = new MaintenanceImageResponse();
        dto.setId(maintenanceImage.getId());
        dto.setUrl(maintenanceImage.getImageUrl());
        dto.setDisplayOrder(maintenanceImage.getDisplayOrder());
        return dto;
    }
}
