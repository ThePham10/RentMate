package com.rentmate.modules.user.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.mapbox.MapboxService;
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
    private final MapboxService mapboxService;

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

        // Handle address update with Mapbox integration
        if (request.getAddress() != null || 
            (request.getStreetNumber() != null || request.getStreetName() != null || 
             request.getWard() != null || request.getDistrict() != null || request.getCity() != null)) {
            
            // If structured address components are provided, use them
            if (request.getStreetName() != null || request.getWard() != null || 
                request.getDistrict() != null || request.getCity() != null) {
                
                // Build full address from components
                String fullAddress = buildVietnamAddress(
                    request.getStreetNumber(),
                    request.getStreetName(),
                    request.getWard(),
                    request.getDistrict(),
                    request.getCity()
                );
                
                // Validate and geocode with Mapbox
                try {
                    java.util.Map<String, Object> mapboxResult = mapboxService.validateAndGeocodeAddress(fullAddress, false);
                    
                    // Store structured components
                    userProfile.setStreetNumber(request.getStreetNumber());
                    userProfile.setStreetName(request.getStreetName());
                    userProfile.setWard(request.getWard());
                    userProfile.setDistrict(request.getDistrict());
                    userProfile.setCity(mapboxResult.containsKey("city") 
                        ? mapboxResult.get("city").toString() 
                        : request.getCity());
                    
                    // Store full validated address
                    userProfile.setAddress(mapboxResult.get("address").toString());
                    
                    // Store coordinates
                    if (mapboxResult.containsKey("latitude") && mapboxResult.containsKey("longitude")) {
                        userProfile.setLatitude(((Number) mapboxResult.get("latitude")).doubleValue());
                        userProfile.setLongitude(((Number) mapboxResult.get("longitude")).doubleValue());
                    }
                } catch (Exception e) {
                    // If Mapbox validation fails, just store the address string
                    userProfile.setAddress(request.getAddress() != null ? request.getAddress() : fullAddress);
                    userProfile.setStreetNumber(request.getStreetNumber());
                    userProfile.setStreetName(request.getStreetName());
                    userProfile.setWard(request.getWard());
                    userProfile.setDistrict(request.getDistrict());
                    userProfile.setCity(request.getCity());
                }
            } else {
                // Just update the address string (backward compatibility)
                userProfile.setAddress(request.getAddress());
            }
        }

        UserProfile updatedProfile = profileRepository.save(userProfile);
        return ProfileResponse.fromUserProfile(updatedProfile);
    }
    
    private String buildVietnamAddress(String streetNumber, String streetName, String ward, String district, String city) {
        String streetNum = (streetNumber != null && !streetNumber.isBlank()) ? streetNumber.trim() : "";
        String street = streetName != null ? streetName.trim() : "";
        String w = ward != null ? ward.trim() : "";
        String d = district != null ? district.trim() : "";
        String c = city != null ? city.trim() : "";

        String streetPart = streetNum.isEmpty()
                ? street
                : String.format("%s %s", streetNum, street);

        return String.format("%s, %s, %s, %s, Vietnam", streetPart, w, d, c);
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
