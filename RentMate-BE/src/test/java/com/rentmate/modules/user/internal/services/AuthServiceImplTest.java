package com.rentmate.modules.user.internal.services;

import com.rentmate.core.security.JwtTokenProvider;
import com.rentmate.modules.notification.api.dto.EmailNotificationDto;
import com.rentmate.modules.user.api.dto.JwtAuthResponse;
import com.rentmate.modules.user.api.dto.LoginRequest;
import com.rentmate.modules.user.api.dto.RegisterRequest;
import com.rentmate.modules.user.api.dto.UpdatePasswordRequest;
import com.rentmate.modules.user.api.dto.UserResponse;
import com.rentmate.modules.user.internal.model.Role;
import com.rentmate.modules.user.internal.model.RoleName;
import com.rentmate.modules.user.internal.model.User;
import com.rentmate.modules.user.internal.model.UserProfile;
import com.rentmate.modules.user.internal.repository.RoleRepository;
import com.rentmate.modules.user.internal.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider tokenProvider;

    @Mock
    private RabbitTemplate rabbitTemplate;

    @InjectMocks
    private AuthServiceImpl authService;

    private RegisterRequest registerRequest;
    private LoginRequest loginRequest;
    private UpdatePasswordRequest updatePasswordRequest;
    private User user;
    private Role role;
    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        
        registerRequest = new RegisterRequest();
        registerRequest.setFullName("Test User");
        registerRequest.setEmail("test@example.com");
        registerRequest.setPassword("password123");
        registerRequest.setRoleName("ROLE_TENANT");

        loginRequest = new LoginRequest();
        loginRequest.setEmail("test@example.com");
        loginRequest.setPassword("password123");

        updatePasswordRequest = new UpdatePasswordRequest();
        updatePasswordRequest.setNewPassword("newPassword123");

        role = new Role();
        role.setName(RoleName.ROLE_TENANT);

        user = new User("test@example.com", "hashedPassword");
        user.setId(userId);
        UserProfile userProfile = new UserProfile(user, "Test User");
        user.setUserProfile(userProfile);
    }

    // Feature 1: registerUser
    @Test
    void registerUser_HappyPath_ReturnsUserResponse() {
        // Arrange
        when(userRepository.existsByEmail(registerRequest.getEmail())).thenReturn(false);
        when(roleRepository.findByName(RoleName.ROLE_TENANT)).thenReturn(Optional.of(role));
        when(passwordEncoder.encode(registerRequest.getPassword())).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenReturn(user);

        // Act
        UserResponse result = authService.registerUser(registerRequest);

        // Assert
        assertNotNull(result);
        verify(userRepository).existsByEmail(registerRequest.getEmail());
        verify(roleRepository).findByName(RoleName.ROLE_TENANT);
        verify(passwordEncoder).encode(registerRequest.getPassword());
        verify(userRepository).save(any(User.class));
        verify(rabbitTemplate).convertAndSend(anyString(), anyString(), any(EmailNotificationDto.class));
    }

    @Test
    void registerUser_EmailExists_ThrowsIllegalStateException() {
        // Arrange
        when(userRepository.existsByEmail(registerRequest.getEmail())).thenReturn(true);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> authService.registerUser(registerRequest)
        );
        assertTrue(exception.getMessage().contains("has existed"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void registerUser_InvalidRole_ThrowsIllegalStateException() {
        // Arrange
        registerRequest.setRoleName("INVALID_ROLE");
        when(userRepository.existsByEmail(registerRequest.getEmail())).thenReturn(false);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> authService.registerUser(registerRequest)
        );
        assertTrue(exception.getMessage().contains("not valid"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void registerUser_AdminRole_ThrowsIllegalStateException() {
        // Arrange
        registerRequest.setRoleName("ROLE_ADMIN");
        when(userRepository.existsByEmail(registerRequest.getEmail())).thenReturn(false);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> authService.registerUser(registerRequest)
        );
        assertTrue(exception.getMessage().contains("ADMIN"));
        verify(userRepository, never()).save(any());
    }

    @Test
    void registerUser_RoleNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        when(userRepository.existsByEmail(registerRequest.getEmail())).thenReturn(false);
        when(roleRepository.findByName(RoleName.ROLE_TENANT)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(
                com.rentmate.core.exception.ResourceNotFoundException.class,
                () -> authService.registerUser(registerRequest)
        );
        verify(userRepository, never()).save(any());
    }

    // Feature 2: loginUser
    @Test
    void loginUser_HappyPath_ReturnsJwtAuthResponse() {
        // Arrange
        Authentication authentication = mock(Authentication.class);
        String jwtToken = "test-jwt-token";
        
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(authentication);
        when(tokenProvider.generateToken(authentication)).thenReturn(jwtToken);

        // Act
        JwtAuthResponse result = authService.loginUser(loginRequest);

        // Assert
        assertNotNull(result);
        assertNotNull(result.getAccessToken());
        assertEquals(jwtToken, result.getAccessToken());
        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
        verify(tokenProvider).generateToken(authentication);
    }

    @Test
    void loginUser_InvalidCredentials_ThrowsBadCredentialsException() {
        // Arrange
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Invalid credentials"));

        // Act & Assert
        assertThrows(
                BadCredentialsException.class,
                () -> authService.loginUser(loginRequest)
        );
        verify(tokenProvider, never()).generateToken(any());
    }

    @Test
    void loginUser_AuthenticationFails_ThrowsException() {
        // Arrange
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new RuntimeException("Authentication failed"));

        // Act & Assert
        assertThrows(
                RuntimeException.class,
                () -> authService.loginUser(loginRequest)
        );
        verify(tokenProvider, never()).generateToken(any());
    }

    @Test
    void loginUser_EmptyPasswordBoundary_StillDelegatesToAuthenticationManager() {
        // Arrange
        Authentication authentication = mock(Authentication.class);
        loginRequest.setPassword("");
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(authentication);
        when(tokenProvider.generateToken(authentication)).thenReturn("token");

        // Act
        JwtAuthResponse result = authService.loginUser(loginRequest);

        // Assert
        assertNotNull(result);
        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
        verify(tokenProvider).generateToken(authentication);
    }

    // Feature 3: updatePassword
    @Test
    void updatePassword_HappyPath_UpdatesPassword() {
        // Arrange
        String userEmail = "test@example.com";
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.of(user));
        when(passwordEncoder.encode(updatePasswordRequest.getNewPassword())).thenReturn("newHashedPassword");
        when(userRepository.save(any(User.class))).thenReturn(user);

        // Act
        authService.updatePassword(updatePasswordRequest, userEmail);

        // Assert
        verify(userRepository).findByEmail(userEmail);
        verify(passwordEncoder).encode(updatePasswordRequest.getNewPassword());
        verify(userRepository).save(user);
        assertEquals("newHashedPassword", user.getPassword());
    }

    @Test
    void updatePassword_UserNotFound_ThrowsResourceNotFoundException() {
        // Arrange
        String userEmail = "nonexistent@example.com";
        when(userRepository.findByEmail(userEmail)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(
                com.rentmate.core.exception.ResourceNotFoundException.class,
                () -> authService.updatePassword(updatePasswordRequest, userEmail)
        );
        verify(passwordEncoder, never()).encode(anyString());
        verify(userRepository, never()).save(any());
    }
}

