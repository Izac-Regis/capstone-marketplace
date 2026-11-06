package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.user.LoginCommand;
import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.application.port.TokenIssuer;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.UnauthorizedException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordHasher passwordHasher;

    @Mock
    private TokenIssuer tokenIssuer;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(userRepository, passwordHasher, tokenIssuer);
    }

    @Test
    @DisplayName("Deve autenticar usuário ativo e retornar token JWT Bearer e resumo do usuário")
    void loginShouldReturnTokenAndSummaryForValidCredentials() {
        User user = activeUser();
        Instant expiresAt = Instant.parse("2026-01-16T12:00:00Z");

        when(userRepository.findByEmailIgnoreCase("maria@example.com")).thenReturn(Optional.of(user));
        when(passwordHasher.matches("senha123", "$2a$10$hash")).thenReturn(true);
        when(tokenIssuer.issue(user)).thenReturn(new TokenIssuer.IssuedToken("jwt.token.here", expiresAt));

        LoginResult result = authService.login(new LoginCommand("  Maria@Example.com ", "senha123"));

        assertEquals("jwt.token.here", result.token());
        assertEquals("Bearer", result.tokenType());
        assertEquals(expiresAt, result.expiresIn());
        assertNotNull(result.user());
        assertEquals("user-1", result.user().id());
        assertEquals("Maria", result.user().name());
        assertEquals("maria@example.com", result.user().email());
        assertEquals("CONSUMER", result.user().role());
    }

    @Test
    @DisplayName("Deve lançar UnauthorizedException (INVALID_CREDENTIALS) quando e-mail não existir")
    void loginShouldThrowUnauthorizedWhenEmailNotFound() {
        when(userRepository.findByEmailIgnoreCase("desconhecido@example.com")).thenReturn(Optional.empty());

        UnauthorizedException ex = assertThrows(
                UnauthorizedException.class,
                () -> authService.login(new LoginCommand("desconhecido@example.com", "senha123"))
        );

        assertEquals("INVALID_CREDENTIALS", ex.getCode());
        verify(tokenIssuer, never()).issue(any());
    }

    @Test
    @DisplayName("Deve lançar UnauthorizedException (INVALID_CREDENTIALS) quando senha estiver incorreta")
    void loginShouldThrowUnauthorizedWhenPasswordDoesNotMatch() {
        User user = activeUser();
        when(userRepository.findByEmailIgnoreCase("maria@example.com")).thenReturn(Optional.of(user));
        when(passwordHasher.matches("errada", "$2a$10$hash")).thenReturn(false);

        UnauthorizedException ex = assertThrows(
                UnauthorizedException.class,
                () -> authService.login(new LoginCommand("maria@example.com", "errada"))
        );

        assertEquals("INVALID_CREDENTIALS", ex.getCode());
        verify(tokenIssuer, never()).issue(any());
    }

    @ParameterizedTest
    @EnumSource(value = User.UserStatus.class, names = {"INACTIVE", "SUSPENDED"})
    @DisplayName("Deve lançar ForbiddenException (USER_INACTIVE) quando usuário estiver inativo ou suspenso")
    void loginShouldThrowForbiddenWhenUserIsNotActive(User.UserStatus status) {
        User user = activeUser();
        user.setStatus(status);
        when(userRepository.findByEmailIgnoreCase("maria@example.com")).thenReturn(Optional.of(user));
        when(passwordHasher.matches("senha123", "$2a$10$hash")).thenReturn(true);

        ForbiddenException ex = assertThrows(
                ForbiddenException.class,
                () -> authService.login(new LoginCommand("maria@example.com", "senha123"))
        );

        assertEquals("USER_INACTIVE", ex.getCode());
        verify(tokenIssuer, never()).issue(any());
    }

    private static User activeUser() {
        return User.builder()
                .id("user-1")
                .name("Maria")
                .email("maria@example.com")
                .passwordHash("$2a$10$hash")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
    }
}

