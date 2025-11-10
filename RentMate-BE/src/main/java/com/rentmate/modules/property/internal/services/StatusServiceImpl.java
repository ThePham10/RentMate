package com.rentmate.modules.property.internal.services;

import com.rentmate.modules.property.api.StatusService;
import com.rentmate.modules.property.dto.StatusResponse;
import com.rentmate.modules.property.internal.repository.StatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatusServiceImpl implements StatusService {

    private final StatusRepository statusRepository;

    @Override
    public List<StatusResponse> getAllStatuses() {
        return statusRepository.findAll().stream()
                .map(StatusResponse::fromStatus)
                .collect(Collectors.toList());
    }
}
