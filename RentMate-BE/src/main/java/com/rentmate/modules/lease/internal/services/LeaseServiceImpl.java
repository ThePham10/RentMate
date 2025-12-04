package com.rentmate.modules.lease.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.CreateLeaseRequest;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.lease.internal.model.Lease;
import com.rentmate.modules.lease.internal.model.LeaseStatus;
import com.rentmate.modules.lease.internal.model.LeaseStatusName;
import com.rentmate.modules.lease.internal.repository.LeaseRepository;
import com.rentmate.modules.lease.internal.repository.LeaseStatusRepository;
import com.rentmate.modules.property.internal.model.*;
import com.rentmate.modules.user.api.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LeaseServiceImpl implements LeaseService {
    private final LeaseRepository leaseRepository;
    private final LeaseStatusRepository leaseStatusRepository;
    private final ProfileService profileService;

    @Override
    public LeaseResponse createLease(CreateLeaseRequest createLeaseRequest, UUID currentUserId) {
        boolean canPost = profileService.userHasRole(currentUserId, "ROLE_LANDLORD");
        if (!canPost) {
            throw new IllegalStateException("Just LANDLORD can create the lease request.");
        }

        LeaseStatus leaseStatusEntity = leaseStatusRepository.findByName(LeaseStatusName.INACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Lease Status", "name", LeaseStatusName.INACTIVE.name()
                ));

        Lease newLease = new Lease();
        newLease.setLandlordId(createLeaseRequest.getLandlordId());
        newLease.setPropertyId(createLeaseRequest.getPropertyId());
        newLease.setTenantId(createLeaseRequest.getTenantId());
        newLease.setDescription(createLeaseRequest.getDescription());
        newLease.setStatus(leaseStatusEntity);
        newLease.setStartDate(createLeaseRequest.getStartDate());
        newLease.setEndDate(createLeaseRequest.getEndDate());

        Lease savedLease = leaseRepository.save(newLease);
        return LeaseResponse.fromLease(savedLease);
    }
}
