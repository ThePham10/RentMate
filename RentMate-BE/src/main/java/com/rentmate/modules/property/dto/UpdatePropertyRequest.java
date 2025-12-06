package com.rentmate.modules.property.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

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
}
