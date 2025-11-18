package com.rentmate.modules.property.internal.services;

import com.rentmate.modules.property.api.TypeService;
import com.rentmate.modules.property.dto.TypeResponse;
import com.rentmate.modules.property.internal.repository.TypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TypeServiceImpl implements TypeService {

    private final TypeRepository typeRepository;

    @Override
    public List<TypeResponse> getAllTypes() {
        return typeRepository.findAll().stream()
                .map(TypeResponse::fromType)
                .collect(Collectors.toList());
    }
}