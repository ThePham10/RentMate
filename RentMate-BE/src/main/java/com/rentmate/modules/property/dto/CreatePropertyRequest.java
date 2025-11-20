package com.rentmate.modules.property.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

@Data
public class CreatePropertyRequest {
    @NotBlank
    private String title;

    private String description;

    @NotBlank
    private String type;

    @NotBlank
    private String address;

    @NotBlank
    private String city;

    @NotNull(message = "Price is required")
    @PositiveOrZero(message = "Price must be 0 or greater")
    private Long price;
}