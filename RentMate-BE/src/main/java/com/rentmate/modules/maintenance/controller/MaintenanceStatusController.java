package com.rentmate.modules.maintenance.controller;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.rentmate.modules.maintenance.api.MaintenanceStatusService;
import com.rentmate.modules.maintenance.dto.MaintenanceStatusResponse;
import java.util.List;

@Tag(name = "Maintenance Statuses")
@RestController
@RequestMapping("/api/maintenance-statuses")
@RequiredArgsConstructor
public class MaintenanceStatusController {
    private final MaintenanceStatusService maintenanceStatusService;

    @Operation(summary = "Get maintenance status list")
    @GetMapping
    public ResponseEntity<List<MaintenanceStatusResponse>> getMaintenanceStatuses() {
        return ResponseEntity.ok(maintenanceStatusService.getAllMaintenanceStatuses());
    }
    
}
