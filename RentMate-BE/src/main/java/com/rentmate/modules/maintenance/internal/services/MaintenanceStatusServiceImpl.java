package com.rentmate.modules.maintenance.internal.services;

import com.rentmate.modules.maintenance.api.MaintenanceStatusService;
import com.rentmate.modules.maintenance.dto.MaintenanceStatusResponse;
import com.rentmate.modules.maintenance.internal.repository.MaintenanceStatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MaintenanceStatusServiceImpl implements MaintenanceStatusService {

    private final MaintenanceStatusRepository maintenanceStatusRepository;

    @Override
    public List<MaintenanceStatusResponse> getAllMaintenanceStatuses() {
        return maintenanceStatusRepository.findAll().stream()
                .map(MaintenanceStatusResponse::fromStatus)
                .collect(Collectors.toList());
    }
    
}
