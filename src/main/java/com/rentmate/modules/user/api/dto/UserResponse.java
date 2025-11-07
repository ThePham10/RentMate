package com.rentmate.modules.user.api.dto;

import com.rentmate.modules.user.internal.model.User;
import lombok.Data;

import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Data
public class UserResponse {
    private UUID id;
    private String email;
    private String fullName;
    private Set<String> roles;

    public static UserResponse fromUser(User user) {
        UserResponse dto = new UserResponse();
        dto.setId(user.getId());
        dto.setEmail(user.getEmail());

        if (user.getUserProfile() != null) {
            dto.setFullName(user.getUserProfile().getFullName());
        }

        dto.setRoles(user.getRoles().stream()
                .map(role -> role.getName().name())
                .collect(Collectors.toSet()));
        return dto;
    }
}
