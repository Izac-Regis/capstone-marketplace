package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.port.IdGenerator;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.BusinessException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private IdGenerator idGenerator;

    private UserService userService;

    @BeforeEach
    void setUp() {
        userService = new UserService(userRepository, passwordEncoder, idGenerator);
    }

    @Test
    void registersUserWithUniqueIdHashedPasswordAndConsumerRole() {
        when(userRepository.existsByEmailIgnoreCase("user@example.com")).thenReturn(false);
        when(idGenerator.generate()).thenReturn("9f1c2b3a-0000-4000-8000-000000000001");
        when(passwordEncoder.encode("secret1")).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserResult result = userService.register(
                new RegisterUserCommand("  Gabriel  ", " User@Example.com ", "secret1")
        );

        assertThat(result.id()).isEqualTo("9f1c2b3a-0000-4000-8000-000000000001");
        assertThat(result.name()).isEqualTo("Gabriel");
        assertThat(result.email()).isEqualTo("user@example.com");
        assertThat(result.role()).isEqualTo("CONSUMER");
        assertThat(result.createdAt()).isNotNull();

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());

        User saved = captor.getValue();
        assertThat(saved.getId()).isEqualTo("9f1c2b3a-0000-4000-8000-000000000001");
        assertThat(saved.getName()).isEqualTo("Gabriel");
        assertThat(saved.getEmail()).isEqualTo("user@example.com");
        assertThat(saved.getPasswordHash()).isEqualTo("hashed-password");
        assertThat(saved.getStatus()).isEqualTo(User.UserStatus.ACTIVE);
        assertThat(saved.getRoles()).containsExactly(User.Role.CONSUMER);
    }

    @Test
    void rejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("user@example.com")).thenReturn(true);

        assertThatThrownBy(() -> userService.register(
                new RegisterUserCommand("Gabriel", "user@example.com", "secret1")
        ))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("Já existe um usuário");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void rejectsInvalidEmail() {
        assertThatThrownBy(() -> userService.register(
                new RegisterUserCommand("Gabriel", "not-an-email", "secret1")
        ))
                .isInstanceOf(BadRequestException.class)
                .extracting(error -> ((BusinessException) error).getCode())
                .isEqualTo("INVALID_EMAIL");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void rejectsTooShortPassword() {
        assertThatThrownBy(() -> userService.register(
                new RegisterUserCommand("Gabriel", "user@example.com", "123")
        ))
                .isInstanceOf(BadRequestException.class)
                .extracting(error -> ((BusinessException) error).getCode())
                .isEqualTo("INVALID_PASSWORD");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void rejectsBlankName() {
        assertThatThrownBy(() -> userService.register(
                new RegisterUserCommand("   ", "user@example.com", "secret1")
        ))
                .isInstanceOf(BadRequestException.class)
                .extracting(error -> ((BusinessException) error).getCode())
                .isEqualTo("INVALID_NAME");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void returnsProfileWhenUserExists() {
        User user = User.builder()
                .id("id-1")
                .name("Gabriel")
                .email("user@example.com")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .createdAt(Instant.parse("2026-01-01T00:00:00Z"))
                .build();
        when(userRepository.findById("id-1")).thenReturn(Optional.of(user));

        UserResult result = userService.getProfile("id-1");

        assertThat(result.id()).isEqualTo("id-1");
        assertThat(result.email()).isEqualTo("user@example.com");
        assertThat(result.role()).isEqualTo("CONSUMER");
    }

    @Test
    void throwsWhenProfileDoesNotExist() {
        when(userRepository.findById("missing")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getProfile("missing"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("não encontrado");
    }
}
