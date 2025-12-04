package com.rentmate.modules.lease.internal.repository;

import com.rentmate.modules.lease.internal.model.LeaseStatus;
import com.rentmate.modules.lease.internal.model.LeaseStatusName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LeaseStatusRepository extends JpaRepository<LeaseStatus, Integer> {
    Optional<LeaseStatus> findByName(LeaseStatusName name);
}
