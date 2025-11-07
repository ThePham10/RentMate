package com.rentmate.modules.user.api;

import com.rentmate.modules.user.api.dto.ProfileResponse;
import com.rentmate.modules.user.api.dto.UpdateProfileRequest;

public interface ProfileService {

    ProfileResponse getMyProfile(String userEmail);

    ProfileResponse updateMyProfile(String userEmail, UpdateProfileRequest request);

    void deleteMyAccount(String userEmail);
}
