package com.rentmate.modules.maintenance.dto;

import java.util.UUID;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "Request to create a new maintenance request")
public class CreateMaintenanceRequest {
    @NotNull
    private UUID propertyID;

    @Schema(description = "Detailed description of the maintenance request", example = "Leaky faucet in the kitchen needs repair")
    private String description;

}
