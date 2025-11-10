package com.rentmate.modules.property.api;

import java.util.List;

import com.rentmate.modules.property.dto.StatusResponse;

public interface StatusService {
    List<StatusResponse> getAllStatuses();
}
