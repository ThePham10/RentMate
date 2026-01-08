package com.rentmate.modules.user.controller;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.ProfileResponse;
import com.rentmate.modules.user.api.dto.UpdateProfileRequest;
import com.rentmate.modules.user.api.dto.UserApiDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.UUID;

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

    @Operation(summary = "Get public profile by User ID")
    @GetMapping("/{id}")
    public ResponseEntity<UserApiDto> getUserProfileById(@PathVariable UUID id) {

        UserApiDto userDto = profileService.findUserById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User", "id", id
                ));

        return ResponseEntity.ok(userDto);
    }

    @Operation(summary = "Update current user's avatar")
    @PostMapping(value = "/my-profile/upload-avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> updateMyAvatar(
            Authentication authentication,
            @RequestParam("file") MultipartFile file) throws IOException {

        String email = getEmailFromAuth(authentication);

        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "File cannot be empty"));
        }

        String newAvatarUrl = profileService.updateAvatar(email, file);

        return ResponseEntity.ok(Map.of("avatarUrl", newAvatarUrl));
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

    @Operation(summary = "Search user by email")
    @GetMapping("/search")
    public ResponseEntity<UserApiDto> searchUserByEmail(@RequestParam String email) {
        UserApiDto userDto = profileService.findUserByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User", "email", email
                ));
        return ResponseEntity.ok(userDto);
    }

    @Operation(summary = "Search user by role")
    @GetMapping("search/{role}")
    public ResponseEntity<List<UserApiDto>> searchUserByRole(@PathVariable String role) {
        List<UserApiDto> userDto = profileService.findUserByRole(role);
        return ResponseEntity.ok(userDto);
    }
}
