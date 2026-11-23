package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdatePasswordCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.port.ImageStoragePort;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.application.security.OwnershipGuard;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

public class UserService {

    private static final int NAME_MIN_LENGTH = 2;
    private static final int NAME_MAX_LENGTH = 120;

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final ImageStoragePort imageStoragePort;
    private final Clock clock;

    public UserService(UserRepository userRepository, PasswordHasher passwordHasher) {
        this(userRepository, passwordHasher, null, Clock.systemUTC());
    }

    public UserService(UserRepository userRepository, PasswordHasher passwordHasher, ImageStoragePort imageStoragePort) {
        this(userRepository, passwordHasher, imageStoragePort, Clock.systemUTC());
    }

    public UserService(UserRepository userRepository, PasswordHasher passwordHasher, Clock clock) {
        this(userRepository, passwordHasher, null, clock);
    }

    public UserService(UserRepository userRepository, PasswordHasher passwordHasher, ImageStoragePort imageStoragePort, Clock clock) {
        this.userRepository = userRepository;
        this.passwordHasher = passwordHasher;
        this.imageStoragePort = imageStoragePort;
        this.clock = clock;
    }

    public UserResult register(RegisterUserCommand command) {
        String name = validateName(command.name());
        String email = normalizeEmail(command.email());

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("EMAIL_ALREADY_EXISTS", "Já existe um usuário cadastrado com este e-mail.");
        }

        Instant now = Instant.now(clock);
        User user = User.builder()
                .name(name)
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
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "Usuário não encontrado."));

        OwnershipGuard.requireOwner(userId, user.getId());
        return toResult(user);
    }

    public UserResult updateProfile(String userId, UpdateProfileCommand command) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "Usuário não encontrado."));

        OwnershipGuard.requireOwner(userId, user.getId());
        user.setName(validateName(command.name()));
        user.setUpdatedAt(Instant.now(clock));

        return toResult(userRepository.save(user));
    }

    public UserResult updateProfilePhoto(String userId, ImageUploadCommand file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "Usuário não encontrado."));

        OwnershipGuard.requireOwner(userId, user.getId());

        String extension = ImageUploadSupport.validate(file);
        String objectKey = "users/" + userId + "/avatar-" + UUID.randomUUID() + "." + extension;
        String avatarUrl = imageStoragePort.upload(objectKey, file.content(), file.size(), file.contentType());

        User.Profile profile = user.getProfile() != null ? user.getProfile() : User.Profile.builder().build();
        String previousAvatarUrl = profile.getAvatarUrl();
        profile.setAvatarUrl(avatarUrl);
        user.setProfile(profile);
        user.setUpdatedAt(Instant.now(clock));
        User saved = userRepository.save(user);

        String previousObjectKey = imageStoragePort.extractObjectKey(previousAvatarUrl);
        if (previousObjectKey != null) {
            imageStoragePort.delete(previousObjectKey);
        }
        return toResult(saved);
    }

    public UserResult updatePassword(String userId, UpdatePasswordCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    private static String validateName(String name) {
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

    static String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(Locale.ROOT);
    }

    static String primaryRole(User user) {
        List<User.Role> roles = user.getRoles();
        if (roles == null || roles.isEmpty()) {
            return null;
        }
        if (roles.contains(User.Role.ADMIN)) {
            return User.Role.ADMIN.name();
        }
        return roles.contains(User.Role.SELLER) ? User.Role.SELLER.name() : roles.get(0).name();
    }

    private static UserResult toResult(User user) {
        String avatarUrl = user.getProfile() == null ? null : user.getProfile().getAvatarUrl();
        return new UserResult(
                user.getId(),
                user.getName(),
                user.getEmail(),
                primaryRole(user),
                user.getCreatedAt(),
                avatarUrl
        );
    }
}
