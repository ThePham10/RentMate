package com.rentmate.modules.lease.internal.services;

import java.io.IOException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.CreateLeaseRequest;
import com.rentmate.modules.lease.dto.LeasePaymentInfoDTO;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.lease.internal.model.Lease;
import com.rentmate.modules.lease.internal.model.LeaseStatus;
import com.rentmate.modules.lease.internal.model.LeaseStatusName;
import com.rentmate.modules.lease.internal.repository.LeaseRepository;
import com.rentmate.modules.lease.internal.repository.LeaseStatusRepository;
import com.rentmate.modules.lease.internal.util.ByteArrayMultipartFile;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.UserApiDto;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class LeaseServiceImpl implements LeaseService {
    private final LeaseRepository leaseRepository;
    private final LeaseStatusRepository leaseStatusRepository;
    private final ProfileService profileService;
    private final PropertyService propertyService;
    private final LeaseAgreementPdfService leaseAgreementPdfService;
    private final FileStorageService fileStorageService;

    private static final String LEASE_AGREEMENT_FOLDER = "lease-agreements";

    @Override
    @Transactional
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

        // Get property details for the agreement
        PropertyResponse property = propertyService.getPropertyById(createLeaseRequest.getPropertyId());
        String propertyType = property.getType() != null ? property.getType() : "property";
        String propertyAddress = property.getAddress() != null ? property.getAddress() : "N/A";

        // Get landlord information
        UserApiDto landlordInfo = profileService.findUserById(createLeaseRequest.getLandlordId())
                .orElseThrow(() -> new ResourceNotFoundException("Landlord", "id", createLeaseRequest.getLandlordId().toString()));
        String landlordName = landlordInfo.getFullName();
        String landlordEmail = landlordInfo.getEmail();
        String landlordPhone = landlordInfo.getPhoneNumber();

        // Get tenant information
        UserApiDto tenantInfo = profileService.findUserById(createLeaseRequest.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant", "id", createLeaseRequest.getTenantId().toString()));
        String tenantName = tenantInfo.getFullName();
        String tenantEmail = tenantInfo.getEmail();
        String tenantPhone = tenantInfo.getPhoneNumber();

        // Create lease first to get the ID
        Lease newLease = new Lease();
        newLease.setLandlordId(createLeaseRequest.getLandlordId());
        newLease.setPropertyId(createLeaseRequest.getPropertyId());
        newLease.setTenantId(createLeaseRequest.getTenantId());
        newLease.setDescription(createLeaseRequest.getDescription());
        newLease.setStatus(leaseStatusEntity);
        newLease.setStartDate(createLeaseRequest.getStartDate());
        newLease.setEndDate(createLeaseRequest.getEndDate());
        newLease.setAmount(paymentAmount);
        newLease.setDocumentUrl("pending"); // Temporary placeholder

        Lease savedLease = leaseRepository.save(newLease);
        UUID leaseId = savedLease.getId();

        try {
            // Generate lease agreement PDF
            byte[] pdfBytes = leaseAgreementPdfService.generateLeaseAgreementPdf(
                    leaseId,
                    landlordName,
                    landlordEmail,
                    landlordPhone,
                    tenantName,
                    tenantEmail,
                    tenantPhone,
                    propertyType,
                    propertyAddress,
                    monthsBetween,
                    createLeaseRequest.getStartDate(),
                    createLeaseRequest.getEndDate(),
                    paymentAmount,
                    "VND"
            );

            // Convert byte array to MultipartFile
            String fileName = "lease_agreement_" + leaseId.toString() + ".pdf";
            MultipartFile pdfFile = new ByteArrayMultipartFile(
                    pdfBytes,
                    "file",
                    fileName,
                    "application/pdf"
            );

            // Upload to Cloudinary
            String documentUrl = fileStorageService.uploadFile(pdfFile, LEASE_AGREEMENT_FOLDER);

            // Update the same lease entity with document URL (don't create a new one)
            savedLease.setDocumentUrl(documentUrl);
            // Use save which will update the existing entity since it has an ID
            leaseRepository.save(savedLease);

            log.info("Lease agreement created successfully: {}", savedLease.getId());

            return LeaseResponse.fromLease(savedLease);
        } catch (IOException e) {
            log.error("Error creating lease agreement: ", e);
            // Clean up the lease if PDF generation/upload fails
            leaseRepository.delete(savedLease);
            throw new RuntimeException("Failed to generate or upload lease agreement: " + e.getMessage(), e);
        }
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
