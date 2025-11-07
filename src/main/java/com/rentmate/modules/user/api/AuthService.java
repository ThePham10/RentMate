package com.rentmate.modules.user.api;

import com.rentmate.modules.user.api.dto.*;

public interface AuthService {
    UserResponse registerUser(RegisterRequest request);
    JwtAuthResponse loginUser(LoginRequest request);
    void updatePassword(UpdatePasswordRequest request, String currentUserEmail);
}
