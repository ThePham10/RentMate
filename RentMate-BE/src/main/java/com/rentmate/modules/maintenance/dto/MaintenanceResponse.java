package com.rentmate.modules.maintenance.dto;

import com.rentmate.modules.maintenance.internal.model.Maintenance;
import com.rentmate.modules.maintenance.internal.model.MaintenanceImage;

import lombok.Data;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Data
public class MaintenanceResponse {
    private UUID id;
    private UUID propertyID;
    private String description;
    private String status;
    private List<String> imageUrls;
    private List<MaintenanceImageResponse> images;

    public static MaintenanceResponse fromMaintenance (Maintenance maintenance) {
        MaintenanceResponse dto = new MaintenanceResponse();
        dto.setId(maintenance.getId());
        dto.setPropertyID(maintenance.getPropertyID());
        dto.setDescription(maintenance.getDescription());
        dto.setStatus(maintenance.getStatus().getName().name());

        if (maintenance.getImages() != null && !maintenance.getImages().isEmpty()) {
            List<MaintenanceImage> sortedImages = maintenance.getImages().stream()
                .sorted((i1, i2) -> {
                    if (i1.getDisplayOrder() == null) return 1;
                    if (i2.getDisplayOrder() == null) return -1;
                    return i1.getDisplayOrder().compareTo(i2.getDisplayOrder());
                })
                .collect(Collectors.toList());

            dto.setImageUrls(sortedImages.stream()
                .map(MaintenanceImage::getImageUrl)
                .collect(Collectors.toList()));

            dto.setImages(sortedImages.stream()
                .map(MaintenanceImageResponse::fromEntity)
                .collect(Collectors.toList()));
        }
            
        return dto;
    }
}
