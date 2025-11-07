package com.rentmate.modules.user.internal.services;

import com.rentmate.modules.user.api.RoleService;
import com.rentmate.modules.user.api.dto.RoleResponse;
import com.rentmate.modules.user.internal.model.RoleName;
import com.rentmate.modules.user.internal.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;

    @Override
    public List<RoleResponse> getRegisterableRoles() {
        return roleRepository.findAll().stream()
                .filter(role -> role.getName() != RoleName.ROLE_ADMIN)
                .map(RoleResponse::fromRole)
                .collect(Collectors.toList());
    }
}
