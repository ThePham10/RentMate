package com.rentmate.modules.maintenance.internal.services;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.maintenance.api.MaintenanceService;
import com.rentmate.modules.maintenance.dto.CreateMaintenanceRequest;
import com.rentmate.modules.maintenance.dto.MaintenanceResponse;
import com.rentmate.modules.maintenance.internal.model.Maintenance;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatus;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatusName;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceRepository;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceStatusRepository;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.user.api.ProfileService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class MaintenanceServiceImpl implements MaintenanceService {
    private final ProfileService profileService;
    private final MaintenanceStatusRepository maintenanceStatusRepository;
    private final PropertyService propertyService;
    private final MaintenanceRepository maintenanceRepository;
    private final LeaseService leaseService;

    @Override
    @Transactional
    public MaintenanceResponse createMaintenance(CreateMaintenanceRequest request, UUID userId) {
        boolean canPost = profileService.userHasRole(userId, "ROLE_TENANT");  

        if (!canPost) {
            throw new IllegalStateException("Just TENANT can create maintenance requests.");
        }

        MaintenanceStatus statusEntity = maintenanceStatusRepository.findByName(MaintenanceStatusName.PENDING)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "MaintenanceStatus", "name", MaintenanceStatusName.PENDING.name()));
        
        String propertyStatus = propertyService.getPropertyById(request.getPropertyID()).getStatus();
        if (!propertyStatus.equals("RENTED")) {
            throw new IllegalStateException("Maintenance requests can only be created for RENTED properties.");
        }

        boolean hasLease = leaseService
        .getAllActiveLeasesByTenantIdAndStatus(userId, "ACTIVE")
        .stream()
        .anyMatch(lease -> lease.getPropertyID().equals(request.getPropertyID()));

        if (!hasLease) {
            throw new IllegalStateException("You can only create maintenance requests for your own rented properties.");
        }

        Maintenance newMaintenanceRequest = new Maintenance();
        newMaintenanceRequest.setPropertyID(request.getPropertyID());
        newMaintenanceRequest.setDescription(request.getDescription());
        newMaintenanceRequest.setStatus(statusEntity);

        Maintenance savedMaintenance = maintenanceRepository.save(newMaintenanceRequest);
        return MaintenanceResponse.fromMaintenance(savedMaintenance);
    }

    @Override
    @Transactional
    public List<MaintenanceResponse> getMaintenanceByTenantId(UUID tenantId) {
        List<LeaseResponse> leases = leaseService.getAllActiveLeasesByTenantIdAndStatus(tenantId, "ACTIVE");
        List<Maintenance> maintenances = maintenanceRepository.findAll().stream()
                .filter(maintenance -> leases.stream()
                        .anyMatch(lease -> lease.getPropertyID().equals(maintenance.getPropertyID())))
                .toList();
        return maintenances.stream()
                .map(MaintenanceResponse::fromMaintenance)
                .toList();
    }

    @Override
    @Transactional
    public List<MaintenanceResponse> getMaintenanceByLandlordId(UUID landlordId) {
        List<LeaseResponse> leases = leaseService.getAllActiveLeasesByLandlordIdAndStatus(landlordId, "ACTIVE");
        List<Maintenance> maintenances = maintenanceRepository.findAll().stream()
                .filter(maintenance -> leases.stream()
                        .anyMatch(lease -> lease.getPropertyID().equals(maintenance.getPropertyID())))
                .toList();
        return maintenances.stream()
                .map(MaintenanceResponse::fromMaintenance)
                .toList();
    }

    @Override
    @Transactional
    public List<MaintenanceResponse> getMaintenanceByPropertyId(UUID propertyId) {
        List<Maintenance> maintenances = maintenanceRepository.findByPropertyID(propertyId);
        return maintenances.stream()
                .map(MaintenanceResponse::fromMaintenance)
                .toList();
    }

    
    @Override
    @Transactional
    public MaintenanceResponse handleCompleteMaintenanceRequest(UUID maintenanceId, String statusName, UUID userId) {
        boolean canUpdate = profileService.userHasRole(userId, "ROLE_LANDLORD") || profileService.userHasRole(userId, "ROLE_PROPERTY_MANAGER");
        if (!canUpdate) {
            throw new IllegalStateException("Only LANDLORD or PROPERTY_MANAGER can update maintenance requests.");
        }

        String userRole;
        if (profileService.userHasRole(userId, "ROLE_LANDLORD")) {
            userRole = "LANDLORD";
        } else if (profileService.userHasRole(userId, "ROLE_PROPERTY_MANAGER")) {
            userRole = "PROPERTY_MANAGER";
        } else {
            throw new IllegalStateException("Only LANDLORD or PROPERTY_MANAGER can update maintenance requests.");
        }

        Maintenance maintenance = maintenanceRepository.findById(maintenanceId)
                .orElseThrow(() -> new ResourceNotFoundException("Maintenance", "id", maintenanceId.toString()));
        
        if(userRole.equals("LANDLORD")) {
            List<PropertyResponse> properties = propertyService.getAllRentedPropertiesByLandlordId(userId, "RENTED");
            boolean isPropertyOwnedByLandlord = properties.stream()
                    .anyMatch(property -> property.getId().equals(maintenance.getPropertyID()));
            if (!isPropertyOwnedByLandlord) {
                throw new IllegalStateException("Landlord can only update maintenance requests for their own properties.");
            }
        } else if (userRole.equals("PROPERTY_MANAGER")) {
            List<PropertyResponse> managedProperties = propertyService.getAllRentedPropertiesByManagerId(userId, "RENTED");
            boolean isPropertyManagedByManager = managedProperties.stream()
                .anyMatch(property -> property.getId().equals(maintenance.getPropertyID()));
            if (!isPropertyManagedByManager) {
                throw new IllegalStateException("Property Manager can only update maintenance requests for their managed properties.");
            }
        }

        boolean isPendingRequest = MaintenanceStatusName.PENDING.equals(maintenance.getStatus().getName());
        if (!isPendingRequest) {
            throw new IllegalStateException("Only PENDING maintenance requests can be updated.");
        }
        MaintenanceStatusName newStatusName;
        try {
            newStatusName = MaintenanceStatusName.valueOf(statusName.trim().toUpperCase());
        } catch (IllegalArgumentException | NullPointerException ex) {
            throw new ResourceNotFoundException("MaintenanceStatus", "name", statusName == null ? "null" : statusName);
        }
        MaintenanceStatus newStatus = maintenanceStatusRepository.findByName(newStatusName)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "MaintenanceStatus", "name", newStatusName.name()));
        maintenance.setStatus(newStatus);

        maintenanceRepository.save(maintenance);
        return MaintenanceResponse.fromMaintenance(maintenance);    
    }
}