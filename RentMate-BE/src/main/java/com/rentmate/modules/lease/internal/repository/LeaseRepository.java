package com.rentmate.modules.lease.internal.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.rentmate.modules.lease.internal.model.Lease;
import com.rentmate.modules.lease.internal.model.LeaseStatus;

public interface LeaseRepository extends JpaRepository<Lease, UUID> {
    List<Lease> findAllLeasesByLandlordId(UUID landlordId);

    List<Lease> findAllActiveLeasesByLandlordIdAndStatus(UUID landlordId, LeaseStatus leaseStatus);

    List<Lease> findAllActiveLeasesByTenantIdAndStatus(UUID tenantId, LeaseStatus leaseStatus);

    List<Lease> findAllLeasesByTenantId(UUID tenantId);
}
