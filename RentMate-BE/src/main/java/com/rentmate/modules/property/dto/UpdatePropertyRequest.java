package com.rentmate.modules.property.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.List;
import java.util.UUID;

@Data
@Schema(description = "Request to update an existing property")
public class UpdatePropertyRequest {
    
    @Schema(description = "Property title", example = "Updated Modern Apartment")
    private String title;
    
    @Schema(description = "Detailed property description", example = "Updated description")
    private String description;
    
    @Schema(
        description = "Monthly rental price in VND (Vietnamese Dong). Minimum: 1,000,000 VND",
        example = "5000000",
        minimum = "1000000"
    )
    private Long price;
    
    @Schema(
        description = "List of amenities (maximum 4). " +
                     "Available amenities: WIFI, AIR_CONDITIONING, PARKING, GYM, POOL, ELEVATOR, SECURITY, FURNISHED, PET_FRIENDLY, BALCONY. " +
                     "If more than 4 amenities are provided, only the first 4 will be saved. " +
                     "Providing this field will replace all existing amenities.",
        example = "[\"WIFI\", \"PARKING\", \"AIR_CONDITIONING\"]"
    )
    private List<String> amenities;
}
