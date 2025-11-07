package com.rentmate.modules.user.api.dto;

import com.rentmate.modules.user.internal.model.Role;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class RoleResponse {
    private Integer id;
    private String name;

    public static RoleResponse fromRole(Role role) {
        return new RoleResponse(role.getId(), role.getName().name());
    }
}
