package com.rentmate.modules.property.controller;

import com.rentmate.modules.property.api.PropertyService;
import com.rentmate.modules.property.dto.PropertyResponse;
import com.rentmate.modules.property.dto.UpdatePropertyRequest;
import com.rentmate.modules.property.internal.model.Property;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.rentmate.modules.property.dto.CreatePropertyRequest;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import java.net.URI;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/property")
@RequiredArgsConstructor
@Tag(name = "Property Management")
@SecurityRequirement(name = "bearerAuth")
public class PropertyController {
    private final PropertyService propertyService;

    @Operation(summary = "Create a new property")
    @PostMapping
    public ResponseEntity<PropertyResponse> createProperty(@Valid @RequestBody CreatePropertyRequest request) {
        PropertyResponse saved = propertyService.createProperty(request);

        return ResponseEntity
                .created(URI.create("/api/properties/" + saved.getPropertyId()))
                .body(saved);
    }

    @GetMapping("/properties/id={propertyId}")
    public ResponseEntity<PropertyResponse> getPropertyById(@PathVariable UUID propertyId) {
        PropertyResponse property = propertyService.getPropertyById(propertyId);
        return ResponseEntity.ok(property);
    }

    @GetMapping("/all-properties")
    public ResponseEntity<Optional<List<Property>>> getAllProperties() {
        Optional<List<Property>> properties = propertyService.getAllProperties();
        return ResponseEntity.ok(properties);
    }

    @GetMapping("/all-properties/{address}")
    public ResponseEntity<Optional<List<Property>>> getAllPropertiesByAddress(@PathVariable String address) {
        Optional<List<Property>> properties = propertyService.getAllPropertiesByAddress(address);

        return ResponseEntity.ok(properties);
    }

    @GetMapping("/type/{typeName}")
    public ResponseEntity<Optional<List<Property>>> getAllPropertiesByType(@PathVariable String typeName) {
        Optional<List<Property>> properties = propertyService.getAllPropertiesByType(typeName);

        return ResponseEntity.ok(properties);
    }

    @GetMapping("/status/{statusName}")
    public ResponseEntity<Optional<List<Property>>> getAllPropertiesByStatus(@PathVariable String statusName) {
        Optional<List<Property>> properties = propertyService.getAllPropertiesByStatus(statusName);
        return ResponseEntity.ok(properties);
    }

    @PutMapping("/id={propertyId}")
    public ResponseEntity<PropertyResponse> updateProperty(@PathVariable UUID propertyId, @RequestBody UpdatePropertyRequest propertyRequest) {
        PropertyResponse propertyResponse = propertyService.updateProperty(propertyId, propertyRequest);
        return ResponseEntity.ok(propertyResponse);
    }

    @DeleteMapping("/id={propertyId}")
    public ResponseEntity<String> deleteProperty(@PathVariable UUID propertyId) {
        propertyService.deleteProperty(propertyId);
        return ResponseEntity.ok("Property has been deleted successfully.");
    }
}
