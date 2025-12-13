package com.rentmate.modules.user.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.storage.FileStorageService;
import com.rentmate.modules.user.api.dto.ProfileResponse;
import com.rentmate.modules.user.api.dto.UpdateProfileRequest;
import com.rentmate.modules.user.api.dto.UserApiDto;
import com.rentmate.modules.user.internal.model.Role;
import com.rentmate.modules.user.internal.model.RoleName;
import com.rentmate.modules.user.internal.model.User;
import com.rentmate.modules.user.internal.model.UserProfile;
import com.rentmate.modules.user.internal.repository.UserProfileRepository;
import com.rentmate.modules.user.internal.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProfileServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserProfileRepository profileRepository;

    @Mock
    private FileStorageService fileStorageService;

    @InjectMocks
    private ProfileServiceImpl profileService;

    private User user;
    private UserProfile userProfile;
    private UUID userId;
    private String userEmail;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        userEmail = "test@example.com";
        
        user = new User(userEmail, "hashedPassword");
        user.setId(userId);
        
        userProfile = new UserProfile(user, "Test User");
        userProfile.setPhoneNumber("1234567890");
        userProfile.setAddress("123 Test St");
        userProfile.setAvatarUrl("http://example.com/avatar.jpg");
        
        user.setUserProfile(userProfile);
    }

    // Feature 1: getMyProfile
    @Test
    void getMyProfile_HappyPath_ReturnsProfileResponse() {
        // Arrange
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.of(userProfile));

        // Act
        ProfileResponse result = profileService.getMyProfile(userEmail);

        // Assert
        assertNotNull(result);
        verify(userRepository).findByEmail(userEmail);
        verify(profileRepository).findById(userId);
    }

    @Test
    void getMyProfile_UserNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> profileService.getMyProfile(userEmail));
        verify(userRepository).findByEmail(userEmail);
        verify(profileRepository, never()).findById(any());
    }

    @Test
    void getMyProfile_ProfileNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> profileService.getMyProfile(userEmail));
        verify(userRepository).findByEmail(userEmail);
        verify(profileRepository).findById(userId);
    }

    // Feature 2: updateAvatar
    @Test
    void updateAvatar_HappyPath_ReturnsAvatarUrl() throws IOException {
        // Arrange
        MultipartFile file = mock(MultipartFile.class);
        String newAvatarUrl = "http://example.com/new-avatar.jpg";
        
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.of(userProfile));
        when(fileStorageService.uploadFile(file, "avatars")).thenReturn(newAvatarUrl);

        // Act
        String result = profileService.updateAvatar(userEmail, file);

        // Assert
        assertEquals(newAvatarUrl, result);
        verify(fileStorageService).uploadFile(file, "avatars");
        verify(profileRepository).save(userProfile);
    }

    @Test
    void updateAvatar_UserNotFound_ThrowsResourceNotFoundException() throws IOException {
        // Arrange
        MultipartFile file = mock(MultipartFile.class);
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> {
            updateAvatarSafely(userEmail, file);
        });
        verify(fileStorageService, never()).uploadFile(any(), anyString());
    }

    @Test
    void updateAvatar_ProfileNotFound_ThrowsResourceNotFoundException() throws IOException {
        // Arrange
        MultipartFile file = mock(MultipartFile.class);
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> {
            updateAvatarSafely(userEmail, file);
        });
        verify(fileStorageService, never()).uploadFile(any(), anyString());
    }

    // Helper method to handle IOException - doesn't declare IOException in throws clause
    private void updateAvatarSafely(String email, MultipartFile file) {
        try {
            profileService.updateAvatar(email, file);
        } catch (IOException e) {
            // IOException should not occur in these test scenarios
            throw new RuntimeException("Unexpected IOException", e);
        }
    }

    @Test
    void updateAvatar_IOException_ThrowsIOException() throws IOException {
        // Arrange
        MultipartFile file = mock(MultipartFile.class);
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.of(userProfile));
        when(fileStorageService.uploadFile(file, "avatars")).thenThrow(new IOException("Upload failed"));

        // Act & Assert
        assertThrows(IOException.class, () -> profileService.updateAvatar(userEmail, file));
    }

    // Feature 3: updateMyProfile
    @Test
    void updateMyProfile_HappyPath_UpdatesAndReturnsProfile() {
        // Arrange
        UpdateProfileRequest request = new UpdateProfileRequest();
        request.setFullName("Updated Name");
        request.setPhoneNumber("9876543210");
        request.setAddress("456 New St");
        
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.of(userProfile));
        when(profileRepository.save(any(UserProfile.class))).thenReturn(userProfile);

        // Act
        ProfileResponse result = profileService.updateMyProfile(userEmail, request);

        // Assert
        assertNotNull(result);
        verify(profileRepository).save(userProfile);
    }

    @Test
    void updateMyProfile_BlankFullName_ThrowsIllegalStateException() {
        // Arrange
        UpdateProfileRequest request = new UpdateProfileRequest();
        request.setFullName("   ");
        
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.of(userProfile));

        // Act & Assert
        assertThrows(IllegalStateException.class, () -> profileService.updateMyProfile(userEmail, request));
        verify(profileRepository, never()).save(any());
    }

    @Test
    void updateMyProfile_UserNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        UpdateProfileRequest request = new UpdateProfileRequest();
        request.setFullName("Updated Name");
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> profileService.updateMyProfile(userEmail, request));
    }

    @Test
    void updateMyProfile_NoFieldsProvided_KeepsExistingData() {
        // Arrange
        UpdateProfileRequest request = new UpdateProfileRequest(); // all nulls
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(profileRepository.findById(userId)).thenReturn(Optional.of(userProfile));
        when(profileRepository.save(any(UserProfile.class))).thenReturn(userProfile);

        // Act
        ProfileResponse result = profileService.updateMyProfile(userEmail, request);

        // Assert
        assertNotNull(result);
        assertEquals("Test User", result.getFullName());
        assertEquals("1234567890", result.getPhoneNumber());
        verify(profileRepository).save(userProfile);
    }

    // Feature 4: deleteMyAccount
    @Test
    void deleteMyAccount_HappyPath_DeletesUser() {
        // Arrange
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));

        // Act
        profileService.deleteMyAccount(userEmail);

        // Assert
        verify(userRepository).delete(user);
    }

    @Test
    void deleteMyAccount_UserNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> profileService.deleteMyAccount(userEmail));
        verify(userRepository, never()).delete(any());
    }

    // Feature 5: findUserById
    @Test
    void findUserById_HappyPath_ReturnsUserApiDto() {
        // Arrange
        Role role = new Role();
        role.setName(RoleName.ROLE_TENANT);
        user.setRoles(Set.of(role));
        
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        // Act
        Optional<UserApiDto> result = profileService.findUserById(userId);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(userId, result.get().getUserId());
        verify(userRepository).findById(userId);
    }

    @Test
    void findUserById_UserNotFound_ReturnsEmpty() {
        // Arrange
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        // Act
        Optional<UserApiDto> result = profileService.findUserById(userId);

        // Assert
        assertTrue(result.isEmpty());
        verify(userRepository).findById(userId);
    }

    // Feature 6: userHasRole
    @Test
    void userHasRole_HappyPath_ReturnsTrue() {
        // Arrange
        Role role = new Role();
        role.setName(RoleName.ROLE_LANDLORD);
        user.setRoles(Set.of(role));
        
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        // Act
        boolean result = profileService.userHasRole(userId, "ROLE_LANDLORD");

        // Assert
        assertTrue(result);
        verify(userRepository).findById(userId);
    }

    @Test
    void userHasRole_UserNotFound_ReturnsFalse() {
        // Arrange
        when(userRepository.findById(userId)).thenReturn(Optional.empty());

        // Act
        boolean result = profileService.userHasRole(userId, "ROLE_LANDLORD");

        // Assert
        assertFalse(result);
    }

    @Test
    void userHasRole_UserDoesNotHaveRole_ReturnsFalse() {
        // Arrange
        Role role = new Role();
        role.setName(RoleName.ROLE_TENANT);
        user.setRoles(Set.of(role));
        
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        // Act
        boolean result = profileService.userHasRole(userId, "ROLE_LANDLORD");

        // Assert
        assertFalse(result);
    }

    // Feature 7: findUserByEmail
    @Test
    void findUserByEmail_HappyPath_ReturnsUserApiDto() {
        // Arrange
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));

        // Act
        Optional<UserApiDto> result = profileService.findUserByEmail(userEmail);

        // Assert
        assertTrue(result.isPresent());
        assertEquals(userEmail, result.get().getEmail());
        verify(userRepository).findByEmail(userEmail);
    }

    @Test
    void findUserByEmail_UserNotFound_ReturnsEmpty() {
        // Arrange
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.empty());

        // Act
        Optional<UserApiDto> result = profileService.findUserByEmail(userEmail);

        // Assert
        assertTrue(result.isEmpty());
        verify(userRepository).findByEmail(userEmail);
    }
}

