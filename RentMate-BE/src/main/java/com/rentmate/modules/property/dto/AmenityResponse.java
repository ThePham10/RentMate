package com.rentmate.modules.property.dto;

import com.rentmate.modules.property.internal.model.Amenity;
import lombok.Data;

@Data
public class AmenityResponse {
    private Integer id;
    private String name;
    private String description;

    public static AmenityResponse fromAmenity(Amenity amenity) {
        AmenityResponse response = new AmenityResponse();
        response.setId(amenity.getId());
        response.setName(amenity.getName().name());
        response.setDescription(amenity.getDescription());
        return response;
    }
}

