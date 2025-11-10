package com.rentmate.modules.property.internal.services;

import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.*;
import com.rentmate.modules.property.internal.repository.PropertyRepository;
import com.rentmate.modules.property.internal.repository.StatusRepository;
import com.rentmate.modules.property.internal.repository.TypeRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PropertyServiceImpl implements PropertyService {

    private final PropertyRepository propertyRepository;
    private final TypeRepository typeRepository;
    private final StatusRepository statusRepository;

    /* @Override
    public PropertyResponse createProperty(CreatePropertyRequest createPropertyRequest) {
        User user = ProfileService.getCurrentLoggedInUser();
        if (user.getRole() != RoleName.ROLE_LANDLORD) {
            throw new IllegalStateException("Only landlords can create properties.");
        }

        UUID managerId = propertyRequest.getType() == Type.HOUSE ? user.getId() : propertyRequest.getManagerID();

        Property property = Property.builder()
                .title(propertyRequest.getTitle())
                .description(propertyRequest.getDescription())
                .address(propertyRequest.getAddress())
                .type(propertyRequest.getType())
                .landlordID(user.getId())
                .managerID(propertyRequest.getManagerID())
                .tenantID(propertyRequest.getTenantID())
                .price(propertyRequest.getPrice())
                .status(Status.AVAILABLE)
                .build();

        Property savedProperty = propertyRepository.save(property);
        return PropertyResponse.fromProperty(savedProperty);
    } */

    @Override
    @Transactional(readOnly = true)
    public PropertyResponse getPropertyById(UUID propertyID) {
        Property property = propertyRepository.findById(propertyID)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyID + " does not exist."));

        return PropertyResponse.fromProperty(property);
    }

    @Override
    public List<PropertyResponse> getAllProperties() {
        return propertyRepository.findAll().stream()
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    @Override
    public List<PropertyResponse> getAllPropertiesByAddress(String address) {
        if (address == null || address.isBlank()) {
            throw new IllegalStateException("Address search term cannot be null or empty.");
        }

        String place = address.trim();
        List<Property> properties = propertyRepository.findByAddressContainingIgnoreCase(place);

        return properties.stream()
                .map(PropertyResponse::fromProperty)
                .toList();
    }

    @Override
    public Optional<List<Property>> getAllPropertiesByType(String typeNameParameter) {
        TypeName typeName;
        try {
            typeName = TypeName.valueOf(typeNameParameter);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Role '" + typeNameParameter + "' not valid.");
        }

        Type type = typeRepository.findByName(typeName)
                .orElseThrow(() -> new IllegalStateException(
                        "Type '" + typeNameParameter + "' cannot be found."
                ));
        return propertyRepository.findByType(type);
    }

    @Override
    public Optional<List<Property>> getAllPropertiesByStatus(String statusNameParameter) {
        StatusName statusName;
        try {
            statusName = StatusName.valueOf(statusNameParameter);
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Status '" + statusNameParameter + "' not valid.");
        }

        Status status = statusRepository.findByName(statusName)
                .orElseThrow(() -> new IllegalStateException(
                        "Status '" + statusNameParameter + "' cannot be found."
                ));

        return propertyRepository.findByStatus(status);
    }

    @Override
    @Transactional
    public PropertyResponse updateProperty(UUID propertyId, UpdatePropertyRequest propertyRequest) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        if (propertyRequest.getAddress() != null) {
            if (propertyRequest.getAddress().isBlank()) {
                throw new IllegalStateException("Address cannot be empty.");
            }
            property.setAddress(propertyRequest.getAddress());
        }

        if (propertyRequest.getDescription() != null) {
            property.setDescription(propertyRequest.getDescription());
        }

        if (propertyRequest.getTitle() != null) {
            if (propertyRequest.getTitle().isBlank()) {
                throw new IllegalStateException("Title cannot be empty.");
            }
            property.setTitle(propertyRequest.getTitle());
        }

        if (propertyRequest.getLandlordID() != null) {
            property.setLandlordID(propertyRequest.getLandlordID());
        }

        if (propertyRequest.getManagerID() != null) {
            property.setManagerID(propertyRequest.getManagerID());
        }

        if (propertyRequest.getTenantID() != null) {
            property.setTenantID(propertyRequest.getTenantID());
        }

        if (propertyRequest.getPrice() != null) {
            property.setPrice(propertyRequest.getPrice());
        }

        property.setUpdatedAt(Instant.from(LocalDate.now()));

        Property updatedProperty = propertyRepository.save(property);
        return PropertyResponse.fromProperty(updatedProperty);
    }

    @Override
    public void deleteProperty(UUID propertyId) {
        Property property = propertyRepository.findById(propertyId)
                        .orElseThrow(() -> new IllegalStateException("Property with id " + propertyId + " does not exist."));

        propertyRepository.delete(property);
    }
}
