package com.capstone.marketplace.infrastructure.security;

import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Locale;

/**
 * Cria a conta de administrador na inicialização, a partir das variáveis {@code ADMIN_EMAIL}
 * e {@code ADMIN_PASSWORD}. O papel ADMIN nunca é concedido pela API pública de cadastro.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(prefix = "app.admin", name = "email")
public class AdminAccountInitializer implements ApplicationRunner {

    private static final int MIN_PASSWORD_LENGTH = 8;

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Value("${app.admin.name:Administrador}")
    private String adminName;

    @Override
    public void run(ApplicationArguments args) {
        if (adminEmail == null || adminEmail.isBlank()) {
            return;
        }
        if (adminPassword == null || adminPassword.length() < MIN_PASSWORD_LENGTH) {
            log.warn("ADMIN_PASSWORD ausente ou com menos de {} caracteres; conta de administrador não criada.",
                    MIN_PASSWORD_LENGTH);
            return;
        }

        String email = adminEmail.trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            log.info("Conta de administrador já existente: {}", email);
            return;
        }

        Instant now = Instant.now();
        userRepository.save(User.builder()
                .name(adminName)
                .email(email)
                .passwordHash(passwordHasher.hash(adminPassword))
                .roles(List.of(User.Role.ADMIN))
                .status(User.UserStatus.ACTIVE)
                .createdAt(now)
                .updatedAt(now)
                .build());
        log.info("Conta de administrador criada: {}", email);
    }
}

