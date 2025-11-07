package com.rentmate.modules.user.controller;

import com.rentmate.modules.user.api.dto.JwtAuthResponse;
import com.rentmate.modules.user.api.dto.LoginRequest;
import com.rentmate.modules.user.api.dto.RegisterRequest;
import com.rentmate.modules.user.api.dto.UserResponse;
import com.rentmate.modules.user.api.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;

@Tag(name = "Authentication")
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerUser(@Valid @RequestBody RegisterRequest r) {
        UserResponse savedUser = authService.registerUser(r);
        return ResponseEntity
                .created(URI.create("/api/users/" + savedUser.getId()))
                .body(savedUser);
    }

    @PostMapping("/login")
    public ResponseEntity<JwtAuthResponse> authenticateUser(@Valid @RequestBody LoginRequest r) {
        JwtAuthResponse response = authService.loginUser(r);
        return ResponseEntity.ok(response);
    }


    @Operation(summary = "(Logout)",
            description = "Endpoint is handled by Spring Security. " +
                    "It will clean SecurityContext on server side. " +
                    "FE should clear JWT token on client side after call this api.")
    @PostMapping("/logout")
    public void logoutUser() {
    }
}