package com.rentmate.modules.lease.internal.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.rentmate.modules.lease.internal.model.Lease;

public interface LeaseRepository extends JpaRepository<Lease, UUID> {
    List<Lease> findAllLeasesByLandlordId(UUID landlordId);

    List<Lease> findAllLeasesByTenantId(UUID tenantId);
}
