package com.rentmate.modules.property.dto;

import com.rentmate.modules.property.internal.model.Status;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class StatusResponse {
    private Integer id;
    private String name;

    public static StatusResponse fromStatus(Status status) {
        return new StatusResponse(status.getId(), status.getName().name());
    }
}
