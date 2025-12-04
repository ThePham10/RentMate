package com.rentmate.modules.lease.dto;

import com.rentmate.modules.lease.internal.model.Lease;
import lombok.Data;
import java.time.Instant;
import java.util.UUID;

@Data
public class LeaseResponse {
    private UUID id;
    private UUID propertyID;
    private UUID landlordID;
    private UUID tenantID;
    private String description;
    private Instant startDate;
    private Instant endDate;
    private String status;

    public static LeaseResponse fromLease (Lease lease) {
        LeaseResponse dto = new LeaseResponse();
        dto.setId(lease.getId());
        dto.setPropertyID(lease.getPropertyId());
        dto.setLandlordID(lease.getLandlordId());
        dto.setTenantID(lease.getTenantId());
        dto.setDescription(lease.getDescription());
        dto.setStartDate(lease.getStartDate());
        dto.setEndDate(lease.getEndDate());
        dto.setStatus(lease.getStatus().getName().name());

        return dto;
    }
}
