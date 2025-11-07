package com.rentmate.modules.user.api;

import com.rentmate.modules.user.api.dto.JwtAuthResponse;
import com.rentmate.modules.user.api.dto.LoginRequest;
import com.rentmate.modules.user.api.dto.RegisterRequest;
import com.rentmate.modules.user.api.dto.UserResponse;

public interface AuthService {
    UserResponse registerUser(RegisterRequest request);
    JwtAuthResponse loginUser(LoginRequest request);
}
