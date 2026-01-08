package com.rentmate.modules.user.api.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @Size(min = 2, message = "Full name must be at least 2 characters")
    private String fullName;

    @Size(min = 6, max = 15, message = "Phone number must be between 6 and 15 digits")
    private String phoneNumber;

    private String address; // Full address string (for backward compatibility)
    
    private String streetNumber;
    private String streetName;
    private String ward;
    private String district;
    private String city;
}
