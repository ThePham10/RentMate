package com.rentmate.modules.user.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.user.api.ProfileService;
import com.rentmate.modules.user.api.dto.ProfileResponse;
import com.rentmate.modules.user.api.dto.UpdateProfileRequest;
import com.rentmate.modules.user.api.dto.UserApiDto;
import com.rentmate.modules.user.internal.model.User;
import com.rentmate.modules.user.internal.model.UserProfile;
import com.rentmate.modules.user.internal.repository.UserProfileRepository;
import com.rentmate.modules.user.internal.repository.UserRepository;
import com.rentmate.modules.user.internal.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import com.rentmate.modules.user.internal.model.Role;
import com.rentmate.modules.user.internal.model.RoleName;

@Service
@RequiredArgsConstructor
public class ProfileServiceImpl implements ProfileService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserProfileRepository profileRepository;
    private final FileStorageService fileStorageService;

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    @Override
    @Transactional(readOnly = true)
    public ProfileResponse getMyProfile(String userEmail) {
        User user = getUserByEmail(userEmail);
        UserProfile userProfile = profileRepository.findById(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("UserProfile", "userId", user.getId()));

        return ProfileResponse.fromUserProfile(userProfile);
    }

    @Override
    @Transactional
    public String updateAvatar(String userEmail, MultipartFile file) throws IOException {
        User user = getUserByEmail(userEmail);
        UserProfile userProfile = profileRepository.findById(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("UserProfile", "userId", user.getId()));

        String newAvatarUrl = fileStorageService.uploadFile(file, "avatars");

        userProfile.setAvatarUrl(newAvatarUrl);
        profileRepository.save(userProfile);

        return newAvatarUrl;
    }

    @Override
    @Transactional
    public ProfileResponse updateMyProfile(String userEmail, UpdateProfileRequest request) {
        User user = getUserByEmail(userEmail);
        UserProfile userProfile = profileRepository.findById(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("UserProfile", "userId", user.getId()));

        if (request.getFullName() != null) {
            if (request.getFullName().isBlank()) {
                throw new IllegalStateException("Full name cannot leave blank.");
            }
            userProfile.setFullName(request.getFullName());
        }

        if (request.getPhoneNumber() != null) {
            userProfile.setPhoneNumber(request.getPhoneNumber());
        }

        if (request.getAddress() != null) {
            userProfile.setAddress(request.getAddress());
        }

        UserProfile updatedProfile = profileRepository.save(userProfile);
        return ProfileResponse.fromUserProfile(updatedProfile);
    }

    @Override
    @Transactional
    public void deleteMyAccount(String userEmail) {
        User user = getUserByEmail(userEmail);

        userRepository.delete(user);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UserApiDto> findUserById(UUID userId) {
        return userRepository.findById(userId)
                .map(UserApiDto::fromUser);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean userHasRole(UUID userId, String roleName) {
        Optional<User> userOpt = userRepository.findById(userId);
        return userOpt.map(user -> user.getRoles().stream()
                .anyMatch(role -> role.getName().name().equals(roleName))).orElse(false);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UserApiDto> findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .map(UserApiDto::fromUser);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserApiDto> findUserByRole(String role) {
        RoleName roleName = RoleName.valueOf(role.toUpperCase());

        Role foundRole = roleRepository.findByName(roleName)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "name", roleName));

        return userRepository.findByRoles(foundRole).stream()
                .map(UserApiDto::fromUser)
                .toList();
    }
}
