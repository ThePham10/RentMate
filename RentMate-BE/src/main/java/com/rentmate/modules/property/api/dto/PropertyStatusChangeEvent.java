package com.rentmate.modules.property.api.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PropertyStatusChangeEvent {
    private UUID propertyId;
    private String newStatus; // RENTED or NOT_RENTED
}

