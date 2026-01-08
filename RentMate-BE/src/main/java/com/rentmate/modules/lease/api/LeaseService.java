package com.rentmate.modules.lease.api;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.rentmate.modules.lease.dto.CreateLeaseRequest;
import com.rentmate.modules.lease.dto.LeasePaymentInfoDTO;
import com.rentmate.modules.lease.dto.LeaseResponse;

public interface LeaseService {

    LeaseResponse createLease(CreateLeaseRequest createPropertyRequest, UUID currentUserId);

    List<LeaseResponse> getAllLeasesByTenantId(UUID tenantId);

    List<LeaseResponse> getAllLeasesByLandlordId(UUID landlordId);

    List<LeaseResponse> getAllActiveLeasesByLandlordIdAndStatus(UUID landlordId, String leaseStatusNameParameter);

    List<LeaseResponse> getAllActiveLeasesByTenantIdAndStatus(UUID tenantId, String leaseStatusNameParameter);

    Optional<LeasePaymentInfoDTO> getLeaseInfoForPayment(UUID leaseId);

    LeaseResponse updateLeaseTransactionId(UUID leaseId, UUID transactionId);
    
    /**
     * Manually update lease status from INACTIVE to ACTIVE
     * Only landlord or property manager can perform this action
     */
    LeaseResponse activateLease(UUID leaseId, UUID currentUserId);      
}
