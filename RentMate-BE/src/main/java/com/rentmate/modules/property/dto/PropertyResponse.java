package com.rentmate.modules.property.dto;

import com.rentmate.modules.property.internal.model.Property;

import lombok.Data;
import java.util.UUID;

@Data
public class PropertyResponse {
    private UUID id;
    private String title;
    private String description;
    private String type;
    private String address;
    private String city;
    private UUID landlordID;
    private UUID managerID;
    private Long price;
    private String status;

    public static PropertyResponse fromProperty (Property property) {
        PropertyResponse dto = new PropertyResponse();
        dto.setId(property.getId());
        dto.setTitle(property.getTitle());
        dto.setDescription(property.getDescription());
        dto.setAddress(property.getAddress());
        dto.setCity(property.getCity());
        dto.setLandlordID(property.getLandlordID());
        dto.setManagerID(property.getManagerID());
        dto.setPrice(property.getPrice());
        dto.setStatus(property.getStatus().getName().name());
        dto.setType(property.getType().getName().name());

        return dto;
    }
}