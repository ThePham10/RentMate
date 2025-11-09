package com.rentmate.modules.user.api.dto;

import com.rentmate.modules.user.internal.model.UserProfile;
import lombok.Data;
import java.util.Set;
import java.util.stream.Collectors;

@Data
public class ProfileResponse {
    private String email;
    private String fullName;
    private String avatarUrl;
    private String phoneNumber;
    private String address;
    private Set<String> roles;

    public static ProfileResponse fromUserProfile(UserProfile profile) {
        ProfileResponse dto = new ProfileResponse();
        dto.setEmail(profile.getUser().getEmail());
        dto.setFullName(profile.getFullName());
        dto.setAvatarUrl(profile.getAvatarUrl());
        dto.setPhoneNumber(profile.getPhoneNumber());
        dto.setAddress(profile.getAddress());
        dto.setRoles(profile.getUser().getRoles().stream()
                .map(role -> role.getName().name())
                .collect(Collectors.toSet()));
        return dto;
    }
}
