package com.rentmate.modules.property.dto;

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
    private Long price;
}