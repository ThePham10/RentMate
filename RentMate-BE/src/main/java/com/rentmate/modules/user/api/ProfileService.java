package com.rentmate.modules.user.api;

import com.rentmate.modules.user.api.dto.ProfileResponse;
import com.rentmate.modules.user.api.dto.UpdateProfileRequest;
import com.rentmate.modules.user.api.dto.UserApiDto;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProfileService {

    ProfileResponse getMyProfile(String userEmail);

    ProfileResponse updateMyProfile(String userEmail, UpdateProfileRequest request);

    void deleteMyAccount(String userEmail);
    String updateAvatar(String userEmail, MultipartFile file) throws IOException;

    /**
     * External Services for Property
     */
    // Return ID, fullName, email, avatar, phone num of user
    Optional<UserApiDto> findUserById(UUID userId);
    Optional<UserApiDto> findUserByEmail(String email);
    List<UserApiDto> findUserByRole(String role);

    // Check if user has role specify or not
    boolean userHasRole(UUID userId, String roleName);

}
