package com.rentmate.modules.lease.internal.repository;

import com.rentmate.modules.lease.internal.model.Lease;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface LeaseRepository extends JpaRepository<Lease, UUID> {
}
