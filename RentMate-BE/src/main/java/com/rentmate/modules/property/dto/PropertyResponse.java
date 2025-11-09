package com.rentmate.modules.property.dto;

import com.rentmate.modules.property.internal.model.Property;
import com.rentmate.modules.property.internal.model.Type;
import com.rentmate.modules.property.internal.model.Status;

import lombok.Data;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.UUID;

@Data
public class PropertyResponse {
    private String title;
    private String description;
    private String type;
    private String address;
    private UUID tenantID;
    private UUID landlordID;
    private UUID managerID;
    private Long price;
    private String status;

    public static PropertyResponse fromUserProfile(Property property) {
        PropertyResponse dto = new PropertyResponse();
        dto.setTitle(property.getTitle());
        dto.setDescription(property.getDescription());
        dto.setAddress(property.getAddress());
        dto.setTenantID(property.getTenantID());
        dto.setLandlordID(property.getLandlordID());
        dto.setManagerID(property.getManagerID());
        dto.setPrice(property.getPrice());
        dto.setStatus(property.getStatus().getName().name());
        dto.setType(property.getType().getName().name());

        return dto;
    }
}