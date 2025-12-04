package com.rentmate.modules.lease.dto;

import com.rentmate.modules.lease.internal.model.Lease;
import lombok.Data;

import java.util.UUID;

@Data
public class LeasePaymentInfoDTO {
    private UUID landlordId;
    private UUID tenantId;
    private Long amount;

    public static LeasePaymentInfoDTO fromLease (Lease lease) {
        LeasePaymentInfoDTO dto = new LeasePaymentInfoDTO();
        dto.setLandlordId(lease.getLandlordId());
        dto.setTenantId(lease.getTenantId());
        dto.setAmount(lease.getAmount());

        return dto;
    }
}
