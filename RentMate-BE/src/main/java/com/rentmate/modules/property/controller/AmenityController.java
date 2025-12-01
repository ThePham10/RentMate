package com.rentmate.modules.property.controller;

import com.rentmate.modules.property.api.AmenityService;
import com.rentmate.modules.property.dto.AmenityResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Amenities")
@RestController
@RequestMapping("/api/amenities")
@RequiredArgsConstructor
public class AmenityController {

    private final AmenityService amenityService;

    @Operation(summary = "Get Amenity list")
    @GetMapping
    public ResponseEntity<List<AmenityResponse>> getAmenities() {
        return ResponseEntity.ok(amenityService.getAllAmenities());
    }
}

