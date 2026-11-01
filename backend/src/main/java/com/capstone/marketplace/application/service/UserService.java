package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdatePasswordCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.port.IdGenerator;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

public class UserService {

    private static final int NAME_MIN_LENGTH = 2;
    private static final int NAME_MAX_LENGTH = 120;
    private static final int PASSWORD_MIN_LENGTH = 6;
    private static final int PASSWORD_MAX_LENGTH = 100;

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final IdGenerator idGenerator;

    public UserService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       IdGenerator idGenerator) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.idGenerator = idGenerator;
    }

    public UserResult register(RegisterUserCommand command) {
        String name = validateName(command.name());
        String email = validateEmail(command.email());
        validatePassword(command.password());

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException(
                    "EMAIL_ALREADY_EXISTS",
                    "Já existe um usuário cadastrado com este e-mail."
            );
        }

        Instant now = Instant.now();
        User user = User.builder()
                .id(idGenerator.generate())
                .name(name)
                .email(email)
                .passwordHash(passwordEncoder.encode(command.password()))
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .createdAt(now)
                .updatedAt(now)
                .build();

        return toResult(userRepository.save(user));
    }

    public UserResult getProfile(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "USER_NOT_FOUND",
                        "Usuário não encontrado."
                ));
        return toResult(user);
    }

    public UserResult updateProfile(String userId, UpdateProfileCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public UserResult updatePassword(String userId, UpdatePasswordCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    private String validateName(String name) {
        if (name == null || name.isBlank()) {
            throw new BadRequestException("INVALID_NAME", "O nome é obrigatório.");
        }

        String normalized = name.trim();
        if (normalized.length() < NAME_MIN_LENGTH || normalized.length() > NAME_MAX_LENGTH) {
            throw new BadRequestException(
                    "INVALID_NAME",
                    "O nome deve ter entre " + NAME_MIN_LENGTH + " e " + NAME_MAX_LENGTH + " caracteres."
            );
        }

        return normalized;
    }

    private String validateEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new BadRequestException("INVALID_EMAIL", "O e-mail é obrigatório.");
        }

        String normalized = email.trim().toLowerCase(Locale.ROOT);
        if (!EMAIL_PATTERN.matcher(normalized).matches()) {
            throw new BadRequestException("INVALID_EMAIL", "O formato do e-mail é inválido.");
        }

        return normalized;
    }

    private void validatePassword(String password) {
        if (password == null || password.isBlank()) {
            throw new BadRequestException("INVALID_PASSWORD", "A senha é obrigatória.");
        }

        if (password.length() < PASSWORD_MIN_LENGTH || password.length() > PASSWORD_MAX_LENGTH) {
            throw new BadRequestException(
                    "INVALID_PASSWORD",
                    "A senha deve ter entre " + PASSWORD_MIN_LENGTH + " e " + PASSWORD_MAX_LENGTH + " caracteres."
            );
        }
    }

    private UserResult toResult(User user) {
        String role = user.getRoles() == null || user.getRoles().isEmpty()
                ? null
                : user.getRoles().get(0).name();

        return new UserResult(
                user.getId(),
                user.getName(),
                user.getEmail(),
                role,
                user.getCreatedAt()
        );
    }
}
