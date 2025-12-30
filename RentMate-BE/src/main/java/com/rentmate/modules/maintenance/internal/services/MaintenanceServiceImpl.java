package com.rentmate.modules.maintenance.internal.services;
import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.lease.api.LeaseService;
import com.rentmate.modules.lease.dto.LeaseResponse;
import com.rentmate.modules.maintenance.api.MaintenanceService;
import com.rentmate.modules.maintenance.dto.CreateMaintenanceRequest;
import com.rentmate.modules.maintenance.dto.MaintenanceResponse;
import com.rentmate.modules.maintenance.internal.model.Maintenance;
import com.rentmate.modules.maintenance.internal.model.MaintenanceImage;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatus;
import com.rentmate.modules.maintenance.internal.model.MaintenanceStatusName;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceImageRepository;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceRepository;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceStatusRepository;
import com.rentmate.modules.notification.api.NotificationService;
import com.rentmate.modules.notification.api.dto.CreateNotificationRequest;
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
    private final MaintenanceImageRepository maintenanceImageRepository;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;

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

        UUID landlordId = leaseService
            .getAllActiveLeasesByTenantIdAndStatus(userId, "ACTIVE")
            .stream()
            .filter(lease -> lease.getPropertyID().equals(request.getPropertyID()))
            .findFirst()
            .map(LeaseResponse::getLandlordID)
            .orElse(null);

        if (!hasLease) {
            throw new IllegalStateException("You can only create maintenance requests for your own rented properties.");
        }

        Maintenance newMaintenanceRequest = new Maintenance();
        newMaintenanceRequest.setPropertyID(request.getPropertyID());
        newMaintenanceRequest.setDescription(request.getDescription());
        newMaintenanceRequest.setStatus(statusEntity);

        Maintenance savedMaintenance = maintenanceRepository.save(newMaintenanceRequest);

        CreateNotificationRequest notificationReq = new CreateNotificationRequest();
        notificationReq.setEvent("MAINTENANCE_PENDING");
        notificationReq.setDescription("New maintenance request created for property ID: " + request.getPropertyID());
        notificationService.createNewNotification(notificationReq, landlordId);

        UUID managerId = propertyService.getPropertyById(request.getPropertyID()).getManagerID();

        if (managerId != null && !managerId.equals(landlordId)) {
            notificationService.createNewNotification(notificationReq, managerId);
        }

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
        
        UUID landlordId = propertyService.getPropertyById(maintenance.getPropertyID()).getLandlordID();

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
        
        UUID tenantId = leaseService
            .getAllActiveLeasesByLandlordIdAndStatus(landlordId, "ACTIVE")
            .stream()
            .findFirst()
            .map(LeaseResponse::getTenantID)
            .orElse(null);
        
        CreateNotificationRequest notificationReq = new CreateNotificationRequest();
        notificationReq.setEvent("MAINTENANCE_DONE");
        notificationReq.setDescription("Your maintenance request for property ID: " + maintenance.getPropertyID() + " has been marked as COMPLETED.");
        notificationService.createNewNotification(notificationReq, tenantId);

        return MaintenanceResponse.fromMaintenance(maintenance);    
    }

    @Override
    @Transactional
    public MaintenanceResponse uploadMaintenanceImage(UUID maintenanceId, List<MultipartFile> files, UUID currentUserId) {
        Maintenance maintenance = maintenanceRepository.findById(maintenanceId)
            .orElseThrow(() -> new ResourceNotFoundException("Maintenance", "id", maintenanceId.toString()));
        LeaseResponse lease = leaseService.getAllActiveLeasesByTenantIdAndStatus(currentUserId, "ACTIVE").stream()
            .filter(l -> l.getPropertyID().equals(maintenance.getPropertyID()))
            .findAny()
            .orElse(null);
        if (!lease.getTenantID().equals(currentUserId)) {
            throw new IllegalStateException("Only the tenant can upload images for this property.");
        }

        long currentImageCount = maintenanceImageRepository.countByMaintenance(maintenance);
        int remainingSlots = (int) (5 - currentImageCount);

        if (remainingSlots <= 0) {
            throw new IllegalStateException("Maintenance request already has maximum 5 images. Please delete an image first.");
        }

        List<MultipartFile> filesToUpload = files.stream()
                .limit(remainingSlots)
                .collect(Collectors.toList());

        try {
            List<String> imageUrls = fileStorageService.uploadFiles(filesToUpload, "maintenance/" + maintenanceId);

            int startOrder = (int) currentImageCount;
            for (int i = 0; i < imageUrls.size(); i++) {
                MaintenanceImage maintenanceImage = new MaintenanceImage();
                maintenanceImage.setMaintenance(maintenance);
                maintenanceImage.setImageUrl(imageUrls.get(i));
                maintenanceImage.setDisplayOrder(startOrder + i);
                maintenanceImageRepository.save(maintenanceImage);
            }
        } catch (IOException e) {
            throw new IllegalStateException("Failed to upload images: " + e.getMessage());
        }

        return MaintenanceResponse.fromMaintenance(maintenanceRepository.findById(maintenanceId).orElse(maintenance));
    }

    @Override
    @Transactional
    public MaintenanceResponse updateMaintenanceImage(UUID maintenanceId, UUID imageId, MultipartFile file, UUID currentUserId) {
        Maintenance maintenance = maintenanceRepository.findById(maintenanceId)
            .orElseThrow(() -> new ResourceNotFoundException("Maintenance", "id", maintenanceId.toString()));
        LeaseResponse lease = leaseService.getAllActiveLeasesByTenantIdAndStatus(currentUserId, "ACTIVE").stream()
            .filter(l -> l.getPropertyID().equals(maintenance.getPropertyID()))
            .findAny()
            .orElse(null);

        if (!lease.getTenantID().equals(currentUserId)) {
            throw new IllegalStateException("Only the tenant can upload images for this property.");
        }

        MaintenanceImage maintenanceImage = maintenanceImageRepository.findByIdAndMaintenance(imageId, maintenance)
                .orElseThrow(
                        () -> new IllegalStateException("Image with id " + imageId + " not found for this maintenance request."));

        try {
            String newImageUrl = fileStorageService.uploadFile(file, "maintenance/" + maintenanceId);
            maintenanceImage.setImageUrl(newImageUrl);
            maintenanceImageRepository.save(maintenanceImage);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to update image: " + e.getMessage());
        }

        return MaintenanceResponse.fromMaintenance(maintenanceRepository.findById(maintenanceId).orElse(maintenance));
    }

    @Override
    @Transactional
    public MaintenanceResponse deleteMaintenanceImage(UUID maintenanceId, UUID imageId, UUID currentUserId) {
        Maintenance maintenance = maintenanceRepository.findById(maintenanceId)
            .orElseThrow(() -> new ResourceNotFoundException("Maintenance", "id", maintenanceId.toString()));
        LeaseResponse lease = leaseService.getAllActiveLeasesByTenantIdAndStatus(currentUserId, "ACTIVE").stream()
            .filter(l -> l.getPropertyID().equals(maintenance.getPropertyID()))
            .findAny()
            .orElse(null);

        if (!lease.getTenantID().equals(currentUserId)) {
            throw new IllegalStateException("Only the tenant can upload images for this property.");
        }

        MaintenanceImage maintenanceImage = maintenanceImageRepository.findByIdAndMaintenance(imageId, maintenance)
                .orElseThrow(
                        () -> new IllegalStateException("Image with id " + imageId + " not found for this maintenance request."));


        // Delete the file from Cloudinary storage
        try {
            fileStorageService.deleteFile(maintenanceImage.getImageUrl());
        } catch (IOException e) {
            log.error("Failed to delete image file from storage: {}", maintenanceImage.getImageUrl(), e);
            // Continue with database deletion even if storage deletion fails
        }

        // Delete the image from database
        maintenanceImageRepository.delete(maintenanceImage);

        // Reorder remaining images to fill the gap
        List<MaintenanceImage> remainingImages = maintenanceImageRepository
                .findByMaintenanceOrderByDisplayOrderAsc(maintenance);
        
        // Update display orders to be sequential starting from 0
        for (int i = 0; i < remainingImages.size(); i++) {
            MaintenanceImage img = remainingImages.get(i);
            if (!img.getDisplayOrder().equals(i)) {
                img.setDisplayOrder(i);
                maintenanceImageRepository.save(img);
            }
        }

        return MaintenanceResponse.fromMaintenance(maintenanceRepository.findById(maintenanceId).orElse(maintenance));
    }
}