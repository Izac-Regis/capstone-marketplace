package com.capstone.marketplace.application.port;

import com.capstone.marketplace.domain.model.User;

import java.time.Instant;

/**
 * Porta para emissão de tokens de acesso para um usuário autenticado.
 */
public interface TokenIssuer {

    IssuedToken issue(User user);

    record IssuedToken(String token, Instant expiresAt) {
    }
}

