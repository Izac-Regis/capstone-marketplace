package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.user.LoginCommand;
import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.port.TokenProvider;
import com.capstone.marketplace.domain.exception.BusinessException;
import com.capstone.marketplace.domain.exception.UnauthorizedException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private TokenProvider tokenProvider;

    private AuthService authService;

    @BeforeEach
    void setUp() {
        authService = new AuthService(userRepository, passwordEncoder, tokenProvider);
    }

    @Test
    void authenticatesValidCredentialsAndReturnsSessionToken() {
        Instant expiration = Instant.parse("2026-01-02T00:00:00Z");
        User user = activeUser();

        when(userRepository.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("secret1", "hashed-password")).thenReturn(true);
        when(tokenProvider.generateToken("id-1", "user@example.com", List.of("CONSUMER")))
                .thenReturn("jwt-token");
        when(tokenProvider.getExpirationInstant()).thenReturn(expiration);

        LoginResult result = authService.login(new LoginCommand("user@example.com", "secret1"));

        assertThat(result.token()).isEqualTo("jwt-token");
        assertThat(result.tokenType()).isEqualTo("Bearer");
        assertThat(result.expiresIn()).isEqualTo(expiration);
        assertThat(result.user().id()).isEqualTo("id-1");
        assertThat(result.user().name()).isEqualTo("Gabriel");
        assertThat(result.user().email()).isEqualTo("user@example.com");
        assertThat(result.user().role()).isEqualTo("CONSUMER");
    }

    @Test
    void normalizesEmailBeforeLookup() {
        Instant expiration = Instant.parse("2026-01-02T00:00:00Z");
        when(userRepository.findByEmailIgnoreCase("user@example.com"))
                .thenReturn(Optional.of(activeUser()));
        when(passwordEncoder.matches("secret1", "hashed-password")).thenReturn(true);
        when(tokenProvider.generateToken(anyString(), anyString(), anyList())).thenReturn("jwt-token");
        when(tokenProvider.getExpirationInstant()).thenReturn(expiration);

        LoginResult result = authService.login(new LoginCommand("  User@Example.com  ", "secret1"));

        assertThat(result.token()).isEqualTo("jwt-token");
        verify(userRepository).findByEmailIgnoreCase("user@example.com");
    }

    @Test
    void rejectsWrongPassword() {
        when(userRepository.findByEmailIgnoreCase("user@example.com"))
                .thenReturn(Optional.of(activeUser()));
        when(passwordEncoder.matches("wrong", "hashed-password")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginCommand("user@example.com", "wrong")))
                .isInstanceOf(UnauthorizedException.class)
                .extracting(error -> ((BusinessException) error).getCode())
                .isEqualTo("INVALID_CREDENTIALS");

        verify(tokenProvider, never()).generateToken(anyString(), anyString(), anyList());
    }

    @Test
    void rejectsUnknownEmail() {
        when(userRepository.findByEmailIgnoreCase("missing@example.com")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(new LoginCommand("missing@example.com", "secret1")))
                .isInstanceOf(UnauthorizedException.class)
                .extracting(error -> ((BusinessException) error).getCode())
                .isEqualTo("INVALID_CREDENTIALS");
    }

    @Test
    void rejectsInactiveUser() {
        User user = activeUser();
        user.setStatus(User.UserStatus.INACTIVE);

        when(userRepository.findByEmailIgnoreCase("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("secret1", "hashed-password")).thenReturn(true);

        assertThatThrownBy(() -> authService.login(new LoginCommand("user@example.com", "secret1")))
                .isInstanceOf(UnauthorizedException.class)
                .extracting(error -> ((BusinessException) error).getCode())
                .isEqualTo("ACCOUNT_INACTIVE");

        verify(tokenProvider, never()).generateToken(anyString(), anyString(), anyList());
    }

    @Test
    void rejectsBlankCredentialsWithoutHittingRepository() {
        assertThatThrownBy(() -> authService.login(new LoginCommand("  ", "secret1")))
                .isInstanceOf(UnauthorizedException.class);

        assertThatThrownBy(() -> authService.login(new LoginCommand("user@example.com", "  ")))
                .isInstanceOf(UnauthorizedException.class);

        verifyNoInteractions(userRepository, passwordEncoder, tokenProvider);
    }

    private User activeUser() {
        return User.builder()
                .id("id-1")
                .name("Gabriel")
                .email("user@example.com")
                .passwordHash("hashed-password")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
    }
}
