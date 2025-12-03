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
        description = "Street number (optional but recommended for better accuracy). " +
                     "Example: '1014'",
        example = "1014"
    )
    private String streetNumber;
    
    @Schema(
        description = "Street name. " +
                     "Example: 'Pham Van Dong'",
        example = "Pham Van Dong"
    )
    private String streetName;
    
    @Schema(
        description = "Ward name (Phường). " +
                     "Example: 'Hiep Binh Chanh'",
        example = "Hiep Binh Chanh"
    )
    private String ward;
    
    @Schema(
        description = "District name (Quận/Huyện). " +
                     "Example: 'Thu Duc'",
        example = "Thu Duc"
    )
    private String district;
    
    @Schema(
        description = "City name (Thành phố). " +
                     "Example: 'Ho Chi Minh City', 'Hanoi'. " +
                     "The address will be constructed in format: '{streetNumber} {streetName}, {ward}, {district}, {city}, Vietnam' " +
                     "and validated with Mapbox API if any address component is updated.",
        example = "Ho Chi Minh City"
    )
    private String city;
    
    @Schema(description = "Manager user ID", example = "550e8400-e29b-41d4-a716-446655440000")
    private UUID managerID;
    
    @Schema(description = "Landlord user ID", example = "550e8400-e29b-41d4-a716-446655440000")
    private UUID landlordID;
    
    @Schema(
        description = "Monthly rental price in VND (Vietnamese Dong). Minimum: 1,000,000 VND",
        example = "5000000",
        minimum = "1000000"
    )
    private Long price;
    
    @Schema(
        description = "Property status", 
        example = "NOT_RENTED",
        allowableValues = {"NOT_RENTED", "RENTED"}
    )
    private String status;
    
    @Schema(
        description = "List of amenities (maximum 4). " +
                     "Available amenities: WIFI, AIR_CONDITIONING, PARKING, GYM, POOL, ELEVATOR, SECURITY, FURNISHED, PET_FRIENDLY, BALCONY. " +
                     "If more than 4 amenities are provided, only the first 4 will be saved. " +
                     "Providing this field will replace all existing amenities.",
        example = "[\"WIFI\", \"PARKING\", \"AIR_CONDITIONING\"]"
    )
    private List<String> amenities;
}
