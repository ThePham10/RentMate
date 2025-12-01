package com.rentmate.modules.property.internal.services;

import com.rentmate.modules.property.api.AmenityService;
import com.rentmate.modules.property.dto.AmenityResponse;
import com.rentmate.modules.property.internal.repository.AmenityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AmenityServiceImpl implements AmenityService {

    private final AmenityRepository amenityRepository;

    @Override
    public List<AmenityResponse> getAllAmenities() {
        return amenityRepository.findAll()
                .stream()
                .map(AmenityResponse::fromAmenity)
                .collect(Collectors.toList());
    }
}

