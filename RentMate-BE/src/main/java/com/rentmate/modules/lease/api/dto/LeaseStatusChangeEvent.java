package com.rentmate.modules.lease.api.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeaseStatusChangeEvent {
    private UUID leaseId;
    private String newStatus; // ACTIVE or INACTIVE
    private UUID propertyId;
}

