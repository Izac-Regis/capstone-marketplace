package com.capstone.marketplace.application.port;

/**
 * Porta para geração e verificação de hashes de senha.
 *
 * <p>Mantém a camada de aplicação independente do algoritmo/framework
 * utilizado (a implementação concreta fica em {@code infrastructure.security}).</p>
 */
public interface PasswordHasher {

    String hash(String rawPassword);

    boolean matches(String rawPassword, String passwordHash);
}

