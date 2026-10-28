package com.capstone.marketplace.domain.service;

import com.capstone.marketplace.infrastructure.web.dto.user.UpdatePasswordRequest;
import com.capstone.marketplace.infrastructure.web.dto.user.UpdateProfileRequest;
import com.capstone.marketplace.infrastructure.web.dto.user.UserRegisterRequest;
import com.capstone.marketplace.infrastructure.web.dto.user.UserResponse;
import org.springframework.stereotype.Service;

/**
 * Serviço de Usuários – Esqueleto inicial para desenvolvimento das regras de negócio.
 */
@Service
public class UserService {

    public UserResponse register(UserRegisterRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public UserResponse getProfile(String userId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public UserResponse updateProfile(String userId, UpdateProfileRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public UserResponse updatePassword(String userId, UpdatePasswordRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }
}
