package com.rentmate.modules.user.api;

import com.rentmate.modules.user.api.dto.RoleResponse;

import java.util.List;

public interface RoleService {
    List<RoleResponse> getRegisterableRoles();
}
