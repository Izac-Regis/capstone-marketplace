package com.capstone.marketplace.application.port;

import java.time.Instant;
import java.util.List;

/**
 * Porta responsável por emitir tokens de sessão.
 */
public interface TokenProvider {

    String generateToken(String userId, String email, List<String> roles);

    Instant getExpirationInstant();
}
