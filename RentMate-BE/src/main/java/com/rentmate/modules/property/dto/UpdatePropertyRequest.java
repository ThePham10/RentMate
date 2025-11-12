package com.rentmate.modules.property.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class UpdatePropertyRequest {
    private String title;
    private String description;
    private String address;
    private String city;
    private UUID managerID;
    private UUID landlordID;
    private Long price;
    private String status;

}
