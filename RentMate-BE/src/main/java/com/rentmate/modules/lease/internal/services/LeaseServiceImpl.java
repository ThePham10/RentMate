package com.rentmate.modules.lease.internal.services;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.CreateLeaseRequest;
import com.rentmate.modules.lease.dto.LeasePaymentInfoDTO;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.lease.internal.model.Lease;
import com.rentmate.modules.lease.internal.model.LeaseStatus;
import com.rentmate.modules.lease.internal.model.LeaseStatusName;
import com.rentmate.modules.lease.internal.repository.LeaseRepository;
import com.rentmate.modules.lease.internal.repository.LeaseStatusRepository;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.internal.model.StatusName;
import com.rentmate.modules.user.api.ProfileService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LeaseServiceImpl implements LeaseService {
    private final LeaseRepository leaseRepository;
    private final LeaseStatusRepository leaseStatusRepository;
    private final ProfileService profileService;
    private final PropertyService propertyService;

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

        // Get the property price by its ID
        Long propertyPrice = propertyService.getPropertyPriceById(createLeaseRequest.getPropertyId());

        // Calculate the month between start date and end date
        ZoneId zone = ZoneId.systemDefault();
        LocalDate startLocal = createLeaseRequest.getStartDate().atZone(zone).toLocalDate();
        LocalDate endLocal = createLeaseRequest.getEndDate().atZone(zone).toLocalDate();
        long monthsBetween = ChronoUnit.MONTHS.between(startLocal, endLocal);

        // Calculate the total payment amount
        Long paymentAmount = propertyPrice * monthsBetween;

        Lease newLease = new Lease();
        newLease.setLandlordId(createLeaseRequest.getLandlordId());
        newLease.setPropertyId(createLeaseRequest.getPropertyId());
        newLease.setTenantId(createLeaseRequest.getTenantId());
        newLease.setDescription(createLeaseRequest.getDescription());
        newLease.setStatus(leaseStatusEntity);
        newLease.setStartDate(createLeaseRequest.getStartDate());
        newLease.setEndDate(createLeaseRequest.getEndDate());
        newLease.setAmount(paymentAmount);

        Lease savedLease = leaseRepository.save(newLease);
        return LeaseResponse.fromLease(savedLease);
    }

    @Override
    public Optional<LeasePaymentInfoDTO> getLeaseInfoForPayment(UUID leaseId) {
        return leaseRepository.findById(leaseId)
                .map(LeasePaymentInfoDTO::fromLease);
    }

    @Override
    public LeaseResponse updateLeaseTransactionId(UUID leaseId, UUID transactionId) {
        Lease lease = leaseRepository.findById(leaseId)
                .orElseThrow(() -> new ResourceNotFoundException("Lease", "id", leaseId.toString()));

        lease.setTransactionId(transactionId);

        if (lease.getStatus().getName() == LeaseStatusName.INACTIVE && lease.getDocumentUrl() != null) {
            LeaseStatus activeStatus = leaseStatusRepository.findByName(LeaseStatusName.ACTIVE)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Lease Status", "name", LeaseStatusName.ACTIVE.name()
                    ));
            lease.setStatus(activeStatus);
        }
        Lease updatedLease = leaseRepository.save(lease);
        return LeaseResponse.fromLease(updatedLease);
    }

    @Override
    public List<LeaseResponse> getAllLeasesByLandlordId(UUID landlordId) {
        boolean isLandlord = profileService.userHasRole(landlordId, "ROLE_LANDLORD");
        
        if (!isLandlord) {
            throw new IllegalStateException("User is not a landlord.");
        }

        List<Lease> landlordLeases = leaseRepository.findAllLeasesByLandlordId(landlordId);

        return landlordLeases.stream()
            .map(LeaseResponse::fromLease)
            .toList();
    }

    @Override
    public List<LeaseResponse> getAllActiveLeasesByLandlordIdAndStatus(UUID landlordId, String leaseStatusNameParameter) {
        boolean isLandlord = profileService.userHasRole(landlordId, "ROLE_LANDLORD");        
        
        LeaseStatusName leaseStatusName;
        try {
            leaseStatusName = LeaseStatusName.valueOf(leaseStatusNameParameter);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Status '" + leaseStatusNameParameter + "' not valid.");
        }

        if (!isLandlord) {
            throw new IllegalStateException("User is not a landlord.");
        }

        LeaseStatus leaseStatus = leaseStatusRepository.findByName(leaseStatusName)
            .orElseThrow(() -> new IllegalStateException(
            "Status '" + leaseStatusNameParameter + "' cannot be found."));

        List<Lease> activeLeases = leaseRepository.findAllActiveLeasesByLandlordIdAndStatus(landlordId, leaseStatus);
        
        return activeLeases.stream()
                .map(LeaseResponse::fromLease) // Ensure you have a fromLease method in LeaseResponse
                .toList();
    }

    @Override
    public List<LeaseResponse> getAllLeasesByTenantId(UUID tenantId) {
        boolean isTenant = profileService.userHasRole(tenantId, "ROLE_TENANT");
        
        if (!isTenant) {
            throw new IllegalStateException("User is not a tenant.");
        }

        List<Lease> tenantLeases = leaseRepository.findAllLeasesByTenantId(tenantId);

        return tenantLeases.stream()
            .map(LeaseResponse::fromLease)
            .toList();
    }

    @Override
    public List<LeaseResponse> getAllActiveLeasesByTenantIdAndStatus(UUID tenantId, String leaseStatusNameParameter) {
        boolean isTenant = profileService.userHasRole(tenantId, "ROLE_TENANT");        
        
        LeaseStatusName leaseStatusName;
        try {
            leaseStatusName = LeaseStatusName.valueOf(leaseStatusNameParameter);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Status '" + leaseStatusNameParameter + "' not valid.");
        }

        if (!isTenant) {
            throw new IllegalStateException("User is not a tenant.");
        }

        LeaseStatus leaseStatus = leaseStatusRepository.findByName(leaseStatusName)
            .orElseThrow(() -> new IllegalStateException(
            "Status '" + leaseStatusNameParameter + "' cannot be found."));

        List<Lease> activeLeases = leaseRepository.findAllActiveLeasesByTenantIdAndStatus(tenantId, leaseStatus);
        
        return activeLeases.stream()
                .map(LeaseResponse::fromLease) // Ensure you have a fromLease method in LeaseResponse
                .toList();
    }
}
