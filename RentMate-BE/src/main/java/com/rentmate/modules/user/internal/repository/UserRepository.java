package com.rentmate.modules.user.internal.repository;

import com.rentmate.modules.user.internal.model.Role;
import com.rentmate.modules.user.internal.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);

    List<User> findByRoles(Role role);

    Boolean existsByEmail(String email);
}
