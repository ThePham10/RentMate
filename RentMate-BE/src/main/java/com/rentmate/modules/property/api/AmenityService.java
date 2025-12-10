package com.rentmate.modules.property.api;

import com.rentmate.modules.property.dto.AmenityResponse;

import java.util.List;

public interface AmenityService {
    List<AmenityResponse> getAllAmenities();
}

