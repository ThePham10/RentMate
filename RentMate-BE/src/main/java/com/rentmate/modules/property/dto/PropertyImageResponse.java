package com.rentmate.modules.property.dto;

import com.rentmate.modules.property.internal.model.PropertyImage;
import lombok.Data;

import java.util.UUID;

@Data
public class PropertyImageResponse {
    private UUID id;
    private String url;
    private Integer displayOrder;

    public static PropertyImageResponse fromEntity(PropertyImage propertyImage) {
        PropertyImageResponse dto = new PropertyImageResponse();
        dto.setId(propertyImage.getId());
        dto.setUrl(propertyImage.getImageUrl());
        dto.setDisplayOrder(propertyImage.getDisplayOrder());
        return dto;
    }
}
