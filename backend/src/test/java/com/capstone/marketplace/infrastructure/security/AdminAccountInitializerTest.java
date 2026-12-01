package com.capstone.marketplace.infrastructure.security;

import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.test.util.ReflectionTestUtils;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminAccountInitializerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordHasher passwordHasher;

    private AdminAccountInitializer initializer;

    @BeforeEach
    void setUp() {
        initializer = new AdminAccountInitializer(userRepository, passwordHasher);
        ReflectionTestUtils.setField(initializer, "adminName", "Admin");
    }

    @Test
    void run_skipsWhenEmailNullOrBlank() {
        ReflectionTestUtils.setField(initializer, "adminEmail", null);
        initializer.run(new DefaultApplicationArguments());

        ReflectionTestUtils.setField(initializer, "adminEmail", "   ");
        initializer.run(new DefaultApplicationArguments());

        verify(userRepository, never()).existsByEmailIgnoreCase(any());
    }

    @Test
    void run_skipsWhenPasswordNullOrTooShort() {
        ReflectionTestUtils.setField(initializer, "adminEmail", "admin@example.com");
        ReflectionTestUtils.setField(initializer, "adminPassword", null);
        initializer.run(new DefaultApplicationArguments());

        ReflectionTestUtils.setField(initializer, "adminPassword", "short");
        initializer.run(new DefaultApplicationArguments());

        verify(userRepository, never()).existsByEmailIgnoreCase(any());
    }

    @Test
    void run_skipsWhenAdminAlreadyExists() {
        ReflectionTestUtils.setField(initializer, "adminEmail", "  ADMIN@example.com ");
        ReflectionTestUtils.setField(initializer, "adminPassword", "StrongPass123!");
        when(userRepository.existsByEmailIgnoreCase("admin@example.com")).thenReturn(true);

        initializer.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(any());
    }

    @Test
    void run_createsAdminWhenValidAndNotExisting() {
        ReflectionTestUtils.setField(initializer, "adminEmail", "  ADMIN@example.com ");
        ReflectionTestUtils.setField(initializer, "adminPassword", "StrongPass123!");
        when(userRepository.existsByEmailIgnoreCase("admin@example.com")).thenReturn(false);
        when(passwordHasher.hash("StrongPass123!")).thenReturn("hashed");

        initializer.run(new DefaultApplicationArguments());

        verify(userRepository).save(any(User.class));
    }
}
