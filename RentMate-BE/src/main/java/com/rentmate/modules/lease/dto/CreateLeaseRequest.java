package com.rentmate.modules.lease.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.Instant;
import java.util.UUID;

@Data
public class CreateLeaseRequest {
    @NotNull
    private UUID landlordId;

    @NotNull
    private UUID propertyId;

    @NotNull
    private UUID tenantId;

    private String description;

    @NotNull
    @JsonFormat(shape = JsonFormat.Shape.STRING)
    private Instant startDate;

    @NotNull
    @JsonFormat(shape = JsonFormat.Shape.STRING)
    private Instant endDate;
}
