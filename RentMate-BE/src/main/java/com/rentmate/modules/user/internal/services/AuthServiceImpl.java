package com.rentmate.modules.user.internal.services;

import com.rentmate.core.exception.ResourceNotFoundException;
import com.rentmate.core.security.JwtTokenProvider;
import com.rentmate.modules.user.api.AuthService;
import com.rentmate.modules.user.api.dto.*;
import com.rentmate.modules.user.internal.model.Role;
import com.rentmate.modules.user.internal.model.RoleName;
import com.rentmate.modules.user.internal.model.User;
import com.rentmate.modules.user.internal.model.UserProfile;
import com.rentmate.modules.user.internal.repository.RoleRepository;
import com.rentmate.modules.user.internal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.rentmate.modules.notification.api.NotificationApiConstants;
import com.rentmate.modules.notification.api.dto.EmailNotificationDto;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import lombok.extern.slf4j.Slf4j;

import java.util.Collections;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final RabbitTemplate rabbitTemplate;

    @Override
    @Transactional
    public UserResponse registerUser(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalStateException("Email " + request.getEmail() + " has existed.");
        }

        RoleName roleToRegister;
        try {
            roleToRegister = RoleName.valueOf(request.getRoleName());
        } catch (IllegalArgumentException e) {
            throw new IllegalStateException("Role '" + request.getRoleName() + "' not valid.");
        }

        if (roleToRegister == RoleName.ROLE_ADMIN) {
            throw new IllegalStateException("Cannot register user with ADMIN roles.");
        }

        Role defaultRole = roleRepository.findByName(roleToRegister)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Role '" + request.getRoleName() + "' cannot be found."
                ));

        String hashedPassword = passwordEncoder.encode(request.getPassword());
        User user = new User(request.getEmail(), hashedPassword);
        user.setRoles(Collections.singleton(defaultRole));

        UserProfile userProfile = new UserProfile(user, request.getFullName());
        user.setUserProfile(userProfile);
        User savedUser = userRepository.save(user);

        log.info("Register Successfully for {}. Prepare send message RabbitMQ...", savedUser.getEmail());
        try {
            String subject = "Welcome to Rentmate!";
            String body = "Hi " + savedUser.getUserProfile().getFullName()
                    + ", Thank you for renting!";

            EmailNotificationDto notificationDto = new EmailNotificationDto(
                    savedUser.getEmail(), subject, body
            );

            rabbitTemplate.convertAndSend(
                    NotificationApiConstants.EXCHANGE_NAME,
                    NotificationApiConstants.ROUTING_KEY_EMAIL,
                    notificationDto
            );
            log.info("Send RabbitMQ message successfully.");

        } catch (Exception e) {
            log.error("Error when sending message RabbitMQ: {}", e.getMessage());
        }

        return UserResponse.fromUser(savedUser);
    }

    @Override
    public JwtAuthResponse loginUser(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);
        return new JwtAuthResponse(jwt);
    }

    @Override
    @Transactional
    public void updatePassword(UpdatePasswordRequest request, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", currentUserEmail));

        String newHashedPassword = passwordEncoder.encode(request.getNewPassword());
        currentUser.setPassword(newHashedPassword);
        userRepository.save(currentUser);
    }
}
