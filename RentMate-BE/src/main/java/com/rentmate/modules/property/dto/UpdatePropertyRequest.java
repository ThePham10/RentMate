package com.rentmate.modules.property.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class UpdatePropertyRequest {
    private String title;
    private String description;
    private String address;
    private UUID managerID;
    private UUID landlordID;
    private UUID tenantID;
    private Long price;

}
