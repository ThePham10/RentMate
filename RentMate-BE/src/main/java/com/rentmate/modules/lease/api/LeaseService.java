package com.rentmate.modules.lease.api;

import com.rentmate.modules.lease.dto.CreateLeaseRequest;
import com.rentmate.modules.lease.dto.LeaseResponse;

import java.util.UUID;

public interface LeaseService {

    LeaseResponse createLease(CreateLeaseRequest createPropertyRequest, UUID currentUserId);
}
