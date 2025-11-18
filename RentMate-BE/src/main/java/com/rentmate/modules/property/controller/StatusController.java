package com.rentmate.modules.property.controller;

import com.rentmate.modules.property.api.StatusService;
import com.rentmate.modules.property.dto.StatusResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Statuses")
@RestController
@RequestMapping("/api/statuses")
@RequiredArgsConstructor
public class StatusController {

    private final StatusService statusService;

    @Operation(summary = "Get status list")
    @GetMapping
    public ResponseEntity<List<StatusResponse>> getStatuses() {
        return ResponseEntity.ok(statusService.getAllStatuses());
    }
}