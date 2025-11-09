package com.rentmate.modules.user.controller;

import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.ProfileResponse;
import com.rentmate.modules.user.api.dto.UpdateProfileRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@Tag(name = "Profile Management")
@SecurityRequirement(name = "bearerAuth")
public class ProfileController {

    private final ProfileService profileService;

    private String getEmailFromAuth(Authentication authentication) {
        return authentication.getName();
    }

    @Operation(summary = "Get current user's profile")
    @GetMapping("/my-profile")
    public ResponseEntity<ProfileResponse> getMyProfile(Authentication authentication) {
        String email = getEmailFromAuth(authentication);
        ProfileResponse profile = profileService.getMyProfile(email);
        return ResponseEntity.ok(profile);
    }

    @Operation(summary = "Update current user's profile")
    @PutMapping("/my-profile")
    public ResponseEntity<ProfileResponse> updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {

        String email = getEmailFromAuth(authentication);
        ProfileResponse updatedProfile = profileService.updateMyProfile(email, request);
        return ResponseEntity.ok(updatedProfile);
    }

    @Operation(summary = "Delete current user's account")
    @DeleteMapping("/my-profile")
    public ResponseEntity<String> deleteMyAccount(Authentication authentication) {
        String email = getEmailFromAuth(authentication);
        profileService.deleteMyAccount(email);
        return ResponseEntity.ok("Account has been deleted successfully.");
    }
}
