package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.user.LoginCommand;
import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.dto.user.UserSummary;
import com.capstone.marketplace.application.port.TokenProvider;
import com.capstone.marketplace.domain.exception.UnauthorizedException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Locale;

public class AuthService {

    private static final String INVALID_CREDENTIALS_CODE = "INVALID_CREDENTIALS";
    private static final String INVALID_CREDENTIALS_MESSAGE = "Credenciais inválidas.";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenProvider tokenProvider;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       TokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    public LoginResult login(LoginCommand command) {
        String email = normalizeEmail(command.email());
        if (email == null
                || email.isBlank()
                || command.password() == null
                || command.password().isBlank()) {
            throw new UnauthorizedException(INVALID_CREDENTIALS_CODE, INVALID_CREDENTIALS_MESSAGE);
        }

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException(
                        INVALID_CREDENTIALS_CODE,
                        INVALID_CREDENTIALS_MESSAGE
                ));

        if (!passwordEncoder.matches(command.password(), user.getPasswordHash())) {
            throw new UnauthorizedException(INVALID_CREDENTIALS_CODE, INVALID_CREDENTIALS_MESSAGE);
        }

        if (user.getStatus() != User.UserStatus.ACTIVE) {
            throw new UnauthorizedException(
                    "ACCOUNT_INACTIVE",
                    "Conta inativa ou suspensa. Procure o suporte."
            );
        }

        List<String> roles = user.getRoles() == null
                ? List.of()
                : user.getRoles().stream().map(Enum::name).toList();

        String token = tokenProvider.generateToken(user.getId(), user.getEmail(), roles);
        String primaryRole = roles.isEmpty() ? null : roles.get(0);

        UserSummary summary = new UserSummary(
                user.getId(),
                user.getName(),
                user.getEmail(),
                primaryRole
        );

        return new LoginResult(token, "Bearer", tokenProvider.getExpirationInstant(), summary);
    }

    private String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }
}
