package com.rentmate.modules.user.api.dto;

import com.rentmate.modules.user.internal.model.User;
import com.rentmate.modules.user.internal.model.UserProfile;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserApiDto {

    private UUID userId;
    private String fullName;
    private String email;
    private String avatarUrl;
    private String phoneNumber;

    public static UserApiDto fromUser(User user) {
        String fullName = null;
        String avatarUrl = null;
        String phoneNumber = null;

        if (user.getUserProfile() != null) {
            UserProfile profile = user.getUserProfile();
            fullName = profile.getFullName();
            avatarUrl = profile.getAvatarUrl();
            phoneNumber = profile.getPhoneNumber();
        }

        return new UserApiDto(
                user.getId(),
                fullName,
                user.getEmail(),
                avatarUrl,
                phoneNumber
        );
    }
}
