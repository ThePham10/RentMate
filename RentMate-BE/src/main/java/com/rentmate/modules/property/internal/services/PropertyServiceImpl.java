package com.rentmate.modules.property.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.CreatePropertyRequest;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.*;
import com.rentmate.modules.property.internal.repository.PropertyRepository;
import com.rentmate.modules.property.internal.repository.StatusRepository;
import com.rentmate.modules.property.internal.repository.TypeRepository;
import com.rentmate.modules.user.api.ProfileService;
import org.springframework.transaction.annotation.Transactional;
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
    private final ProfileService profileService;

    @Override
    public PropertyResponse createProperty(CreatePropertyRequest createPropertyRequest, UUID currentUserId) {
        boolean canPost = profileService.userHasRole(currentUserId, "ROLE_LANDLORD") ||
                profileService.userHasRole(currentUserId, "ROLE_PROPERTY_MANAGER");
        if (!canPost) {
            throw new IllegalStateException("Just LANDLORD or MANAGER can post the property.");
        }

        TypeName typeNameEnum = TypeName.valueOf(createPropertyRequest.getType().toUpperCase());
        Type typeEntity = typeRepository.findByName(typeNameEnum)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Type ", "name", createPropertyRequest.getType()
                ));

        Status statusEntity = statusRepository.findByName(StatusName.NOT_RENTED)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Status", "name", StatusName.NOT_RENTED.name()
                ));

        Property newProperty = new Property();
        newProperty.setTitle(createPropertyRequest.getTitle());
        newProperty.setDescription(createPropertyRequest.getDescription());
        newProperty.setAddress(createPropertyRequest.getAddress());
        newProperty.setCity(createPropertyRequest.getCity());
        newProperty.setType(typeEntity);
        newProperty.setPrice(createPropertyRequest.getPrice());
        newProperty.setLandlordID(currentUserId);
        newProperty.setStatus(statusEntity);

        Property savedProperty = propertyRepository.save(newProperty);
        return PropertyResponse.fromProperty(savedProperty);
    }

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
    public List<PropertyResponse> getAllPropertiesByCity(String city) {
        if (city == null || city.isBlank()) {
            throw new IllegalStateException("Address search term cannot be null or empty.");
        }

        List<Property> properties = propertyRepository.findByCity(city);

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

        if (propertyRequest.getCity() != null) {
            if (propertyRequest.getCity().isBlank()) {
                throw new IllegalStateException("City cannot be empty.");
            }
            property.setCity(propertyRequest.getCity());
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

        if (propertyRequest.getPrice() != null) {
            property.setPrice(propertyRequest.getPrice());
        }


        if (propertyRequest.getStatus() != null) {
            Status statusEntity = statusRepository.findByName(StatusName.valueOf(propertyRequest.getStatus()))
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Status", "name", StatusName.NOT_RENTED.name()
                    ));
            property.setStatus(statusEntity);
        }

        property.setUpdatedAt(Instant.now());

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
