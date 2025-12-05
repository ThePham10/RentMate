package com.rentmate.modules.property.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
@Schema(description = "Request to create a new property")
public class CreatePropertyRequest {
    
    @NotBlank(message = "Title is required")
    @Schema(description = "Property title", example = "Modern Apartment in District 1", requiredMode = Schema.RequiredMode.REQUIRED)
    private String title;

    @Schema(description = "Detailed property description", example = "Beautiful 2-bedroom apartment with modern amenities")
    private String description;

    @NotBlank(message = "Type is required")
    @Schema(description = "Property type", example = "APARTMENT", allowableValues = {"APARTMENT", "HOUSE", "CONDO", "VILLA"}, requiredMode = Schema.RequiredMode.REQUIRED)
    private String type;

    @Schema(
        description = "Street number (optional but recommended for better accuracy). " +
                     "Example: '1014'",
        example = "1014"
    )
    private String streetNumber;

    @NotBlank(message = "Street name is required")
    @Schema(
        description = "Street name. " +
                     "Example: 'Pham Van Dong'",
        example = "Pham Van Dong",
        requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String streetName;

    @NotBlank(message = "Ward is required")
    @Schema(
        description = "Ward name (Phường). " +
                     "Example: 'Hiep Binh Chanh'",
        example = "Hiep Binh Chanh",
        requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String ward;

    @NotBlank(message = "District is required")
    @Schema(
        description = "District name (Quận/Huyện). " +
                     "Example: 'Thu Duc'",
        example = "Thu Duc",
        requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String district;

    @NotBlank(message = "City is required")
    @Schema(
        description = "City name (Thành phố). " +
                     "Example: 'Ho Chi Minh City', 'Hanoi', 'Da Nang'. " +
                     "The address will be constructed in format: '{streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam' " +
                     "and validated with Mapbox API. The city will be automatically extracted and validated from Mapbox response.",
        example = "Ho Chi Minh City",
        requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String city;

    @NotNull(message = "Price is required")
    @jakarta.validation.constraints.Min(value = 1000000, message = "Price must be at least 1,000,000 VND")
    @Schema(
        description = "Monthly rental price in VND (Vietnamese Dong). Minimum: 1,000,000 VND",
        example = "5000000",
        minimum = "1000000",
        requiredMode = Schema.RequiredMode.REQUIRED
    )
    private Long price;
    
    @Schema(
        description = "List of amenities (maximum 4). " +
                     "Available amenities: WIFI, AIR_CONDITIONING, PARKING, GYM, POOL, ELEVATOR, SECURITY, FURNISHED, PET_FRIENDLY, BALCONY. " +
                     "If more than 4 amenities are provided, only the first 4 will be saved.",
        example = "[\"WIFI\", \"PARKING\", \"AIR_CONDITIONING\"]"
    )
    private List<String> amenities;
}