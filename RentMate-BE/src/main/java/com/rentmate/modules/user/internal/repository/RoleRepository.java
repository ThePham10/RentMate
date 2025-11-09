package com.rentmate.modules.user.internal.repository;

import com.rentmate.modules.user.internal.model.Role;
import com.rentmate.modules.user.internal.model.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Integer> {
    Optional<Role> findByName(RoleName name);
}
