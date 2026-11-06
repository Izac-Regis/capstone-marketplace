package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdatePasswordCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

public class UserService {

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final Clock clock;

    public UserService(UserRepository userRepository, PasswordHasher passwordHasher) {
        this(userRepository, passwordHasher, Clock.systemUTC());
    }

    public UserService(UserRepository userRepository, PasswordHasher passwordHasher, Clock clock) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.clock = clock;
    }

    public UserResult register(RegisterUserCommand command) {
        String email = normalizeEmail(command.email());

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("EMAIL_ALREADY_EXISTS", "Já existe um usuário cadastrado com este e-mail.");
        }

        Instant now = Instant.now(clock);
        User user = User.builder()
                .name(command.name().trim())
                .email(email)
                .passwordHash(passwordHasher.hash(command.password()))
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResult(userRepository.save(user));
    }

    public UserResult getProfile(String userId) {
        return userRepository.findById(userId)
                .map(UserService::toResult)
                .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "Usuário não encontrado."));
    }

    public UserResult updateProfile(String userId, UpdateProfileCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public UserResult updatePassword(String userId, UpdatePasswordCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    static String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    static String primaryRole(User user) {
        List<User.Role> roles = user.getRoles();
        if (roles == null || roles.isEmpty()) {
            return null;
        }
        return roles.contains(User.Role.SELLER) ? User.Role.SELLER.name() : roles.get(0).name();
    }

    private static UserResult toResult(User user) {
        return new UserResult(user.getId(), user.getName(), user.getEmail(), primaryRole(user), user.getCreatedAt());
    }
}
