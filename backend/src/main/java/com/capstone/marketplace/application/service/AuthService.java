package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.user.LoginCommand;
import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.dto.user.UserSummary;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.application.port.TokenIssuer;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.UnauthorizedException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;

public class AuthService {

    static final String TOKEN_TYPE = "Bearer";

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final TokenIssuer tokenIssuer;

    public AuthService(UserRepository userRepository, PasswordHasher passwordHasher, TokenIssuer tokenIssuer) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.tokenIssuer = tokenIssuer;
    }

    public LoginResult login(LoginCommand command) {
        User user = userRepository.findByEmailIgnoreCase(UserService.normalizeEmail(command.email()))
                .filter(found -> passwordHasher.matches(command.password(), found.getPasswordHash()))
                .orElseThrow(AuthService::invalidCredentials);

        if (user.getStatus() != null && user.getStatus() != User.UserStatus.ACTIVE) {
            throw new ForbiddenException("USER_INACTIVE", "Usuário inativo ou suspenso.");
        }

        TokenIssuer.IssuedToken issued = tokenIssuer.issue(user);
        UserSummary summary = new UserSummary(
                user.getId(), user.getName(), user.getEmail(), UserService.primaryRole(user));

        return new LoginResult(issued.token(), TOKEN_TYPE, issued.expiresAt(), summary);
    }

    private static UnauthorizedException invalidCredentials() {
        // Mesma mensagem para e-mail inexistente e senha incorreta (evita enumeração de usuários).
        return new UnauthorizedException("INVALID_CREDENTIALS", "Credenciais inválidas.");
    }
}
