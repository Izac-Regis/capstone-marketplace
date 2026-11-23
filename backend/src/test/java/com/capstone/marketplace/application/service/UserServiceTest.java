package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.port.ImageStoragePort;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    private static final Instant FIXED_NOW = Instant.parse("2026-01-15T12:00:00Z");

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordHasher passwordHasher;

    @Mock
    private ImageStoragePort imageStoragePort;

    private UserService userService;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(FIXED_NOW, ZoneOffset.UTC);
        userService = new UserService(userRepository, passwordHasher, imageStoragePort, clock);
    }

    @Test
    @DisplayName("Deve cadastrar usuário com papel CONSUMER, status ACTIVE, e-mail normalizado e senha com hash")
    void registerShouldCreateActiveConsumerWithHashedPassword() {
        RegisterUserCommand command = new RegisterUserCommand("  Maria Silva  ", "  Maria.Silva@Example.COM ", "senha123");
        when(userRepository.existsByEmailIgnoreCase("maria.silva@example.com")).thenReturn(false);
        when(passwordHasher.hash("senha123")).thenReturn("$2a$10$hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId("user-1");
            return u;
        });

        UserResult result = userService.register(command);

        assertEquals("user-1", result.id());
        assertEquals("Maria Silva", result.name());
        assertEquals("maria.silva@example.com", result.email());
        assertEquals("CONSUMER", result.role());
        assertEquals(FIXED_NOW, result.createdAt());

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertEquals("$2a$10$hashed", saved.getPasswordHash());
        assertNotEquals("senha123", saved.getPasswordHash());
        assertEquals(List.of(User.Role.CONSUMER), saved.getRoles());
        assertEquals(User.UserStatus.ACTIVE, saved.getStatus());
        assertEquals(FIXED_NOW, saved.getCreatedAt());
    }

    @Test
    @DisplayName("Deve lançar ConflictException (EMAIL_ALREADY_EXISTS) quando e-mail já estiver cadastrado")
    void registerShouldThrowConflictWhenEmailAlreadyExists() {
        RegisterUserCommand command = new RegisterUserCommand("João", "joao@example.com", "senha123");
        when(userRepository.existsByEmailIgnoreCase("joao@example.com")).thenReturn(true);

        ConflictException ex = assertThrows(ConflictException.class, () -> userService.register(command));

        assertEquals("EMAIL_ALREADY_EXISTS", ex.getCode());
        verify(userRepository, never()).save(any());
        verify(passwordHasher, never()).hash(any());
    }

    @Test
    @DisplayName("Deve retornar perfil do usuário quando encontrado e priorizar papel SELLER quando presente")
    void getProfileShouldReturnUserAndPreferSellerRole() {
        User seller = User.builder()
                .id("user-2")
                .name("Loja X")
                .email("loja@example.com")
                .roles(List.of(User.Role.CONSUMER, User.Role.SELLER))
                .status(User.UserStatus.ACTIVE)
                .createdAt(FIXED_NOW)
                .build();
        when(userRepository.findById("user-2")).thenReturn(Optional.of(seller));

        UserResult result = userService.getProfile("user-2");

        assertEquals("user-2", result.id());
        assertEquals("SELLER", result.role());
    }

    @Test
    @DisplayName("Deve lançar ResourceNotFoundException (USER_NOT_FOUND) quando usuário não existir")
    void getProfileShouldThrowNotFoundWhenMissing() {
        when(userRepository.findById("inexistente")).thenReturn(Optional.empty());

        ResourceNotFoundException ex = assertThrows(
                ResourceNotFoundException.class,
                () -> userService.getProfile("inexistente")
        );

        assertEquals("USER_NOT_FOUND", ex.getCode());
    }

    @Test
    @DisplayName("Deve atualizar apenas o nome e updatedAt, preservando os demais dados do usuário")
    void updateProfileShouldUpdateOnlyNameAndTimestamp() {
        Instant createdAt = FIXED_NOW.minusSeconds(3600);
        User user = User.builder()
                .id("user-1")
                .name("Nome Antigo")
                .email("user@example.com")
                .passwordHash("hash")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .createdAt(createdAt)
                .updatedAt(createdAt)
                .build();
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserResult result = userService.updateProfile("user-1", new UpdateProfileCommand("  Nome Novo  "));

        assertEquals("Nome Novo", result.name());
        assertEquals("user@example.com", result.email());
        assertEquals("CONSUMER", result.role());
        assertEquals(createdAt, result.createdAt());
        assertEquals("Nome Novo", user.getName());
        assertEquals("user@example.com", user.getEmail());
        assertEquals("hash", user.getPasswordHash());
        assertEquals(List.of(User.Role.CONSUMER), user.getRoles());
        assertEquals(User.UserStatus.ACTIVE, user.getStatus());
        assertEquals(createdAt, user.getCreatedAt());
        assertEquals(FIXED_NOW, user.getUpdatedAt());
        verify(userRepository).save(user);
    }

    @Test
    @DisplayName("Deve lançar ResourceNotFoundException ao tentar atualizar usuário inexistente")
    void updateProfileShouldThrowNotFoundWhenMissing() {
        when(userRepository.findById("inexistente")).thenReturn(Optional.empty());

        ResourceNotFoundException ex = assertThrows(
                ResourceNotFoundException.class,
                () -> userService.updateProfile("inexistente", new UpdateProfileCommand("Novo Nome"))
        );

        assertEquals("USER_NOT_FOUND", ex.getCode());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve lançar BadRequestException quando o nome for inválido na atualização")
    void updateProfileShouldRejectInvalidName() {
        User user = User.builder()
                .id("user-1")
                .name("Nome Antigo")
                .email("user@example.com")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> userService.updateProfile("user-1", new UpdateProfileCommand("   "))
        );

        assertEquals("INVALID_NAME", ex.getCode());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve retornar 403 ao tentar atualizar usuário que não é o dono do token")
    void updateProfileShouldRejectDifferentOwner() {
        User otherUser = User.builder()
                .id("user-2")
                .name("Outro Usuário")
                .email("outro@example.com")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
        when(userRepository.findById("user-1")).thenReturn(Optional.of(otherUser));

        ForbiddenException ex = assertThrows(
                ForbiddenException.class,
                () -> userService.updateProfile("user-1", new UpdateProfileCommand("Novo Nome"))
        );

        assertEquals("USER_ACCESS_DENIED", ex.getCode());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Deve retornar 403 ao consultar perfil de usuário que não é o dono do token")
    void getProfileShouldRejectDifferentOwner() {
        User otherUser = User.builder()
                .id("user-2")
                .name("Outro Usuário")
                .email("outro@example.com")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
        when(userRepository.findById("user-1")).thenReturn(Optional.of(otherUser));

        ForbiddenException ex = assertThrows(
                ForbiddenException.class,
                () -> userService.getProfile("user-1")
        );

        assertEquals("USER_ACCESS_DENIED", ex.getCode());
    }

    // ── Consulta ─────────────────────────────────────────────────────────

    @Test
    @DisplayName("Consulta de perfil não deve persistir nem alterar dados nem expor o hash da senha")
    void getProfileShouldBeReadOnly() {
        Instant createdAt = FIXED_NOW.minusSeconds(60);
        User user = consumer("user-1", "Ana Clara", "ana@example.com");
        user.setCreatedAt(createdAt);
        user.setUpdatedAt(createdAt);
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));

        UserResult result = userService.getProfile("user-1");

        assertEquals(new UserResult("user-1", "Ana Clara", "ana@example.com", "CONSUMER", createdAt, null), result);
        assertEquals("Ana Clara", user.getName());
        assertEquals(createdAt, user.getUpdatedAt());
        verify(userRepository, never()).save(any());
        verifyNoInteractions(passwordHasher);
    }

    @Test
    @DisplayName("Consulta de perfil deve retornar o papel CONSUMER para usuário sem papel de vendedor")
    void getProfileShouldReturnConsumerRole() {
        when(userRepository.findById("user-1")).thenReturn(Optional.of(consumer("user-1", "Ana", "ana@example.com")));

        assertEquals("CONSUMER", userService.getProfile("user-1").role());
    }

    // ── Atualização ──────────────────────────────────────────────────────

    @ParameterizedTest(name = "[{index}] nome com {0} caracteres deve ser aceito")
    @ValueSource(ints = {2, 120})
    @DisplayName("Atualização deve aceitar nomes nos limites de tamanho (2 e 120 caracteres)")
    void updateProfileShouldAcceptNameAtLengthBoundaries(int length) {
        User user = consumer("user-1", "Nome Antigo", "user@example.com");
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        String name = "a".repeat(length);

        UserResult result = userService.updateProfile("user-1", new UpdateProfileCommand(name));

        assertEquals(name, result.name());
        verify(userRepository).save(user);
    }

    @ParameterizedTest(name = "[{index}] nome \"{0}\" deve ser rejeitado")
    @NullSource
    @ValueSource(strings = {"", "a", "  a  "})
    @DisplayName("Atualização deve rejeitar nome nulo, vazio ou com menos de 2 caracteres após trim")
    void updateProfileShouldRejectNullOrTooShortName(String name) {
        User user = consumer("user-1", "Nome Antigo", "user@example.com");
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> userService.updateProfile("user-1", new UpdateProfileCommand(name))
        );

        assertEquals("INVALID_NAME", ex.getCode());
        assertEquals("Nome Antigo", user.getName());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Atualização deve rejeitar nome com mais de 120 caracteres sem alterar o usuário")
    void updateProfileShouldRejectTooLongName() {
        User user = consumer("user-1", "Nome Antigo", "user@example.com");
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> userService.updateProfile("user-1", new UpdateProfileCommand("a".repeat(121)))
        );

        assertEquals("INVALID_NAME", ex.getCode());
        assertEquals("Nome Antigo", user.getName());
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Atualização deve retornar o estado persistido devolvido pelo repositório")
    void updateProfileShouldReturnPersistedState() {
        User user = consumer("user-1", "Nome Antigo", "user@example.com");
        User persisted = consumer("user-1", "Nome Persistido", "user@example.com");
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(persisted);

        UserResult result = userService.updateProfile("user-1", new UpdateProfileCommand("Nome Novo"));

        assertEquals("Nome Persistido", result.name());
    }

    @Test
    @DisplayName("Atualização de foto deve enviar a imagem, persistir a URL e remover o avatar anterior")
    void updateProfilePhotoShouldUploadPersistAndDeletePreviousAvatar() {
        User user = consumer("user-1", "Ana Clara", "ana@example.com");
        String previousUrl = "http://storage.test/bucket/users/user-1/old.png";
        String newUrl = "http://storage.test/bucket/users/user-1/avatar-new.png";
        user.setProfile(User.Profile.builder().avatarUrl(previousUrl).build());
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        when(imageStoragePort.upload(anyString(), any(InputStream.class), eq(3L), eq("image/png")))
                .thenReturn(newUrl);
        when(imageStoragePort.extractObjectKey(previousUrl)).thenReturn("users/user-1/old.png");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        byte[] bytes = {1, 2, 3};

        UserResult result = userService.updateProfilePhoto(
                "user-1",
                new ImageUploadCommand("avatar.png", "image/png", bytes.length, new ByteArrayInputStream(bytes))
        );

        assertEquals(newUrl, result.avatarUrl());
        assertEquals(newUrl, user.getProfile().getAvatarUrl());
        assertEquals(FIXED_NOW, user.getUpdatedAt());

        ArgumentCaptor<String> keyCaptor = ArgumentCaptor.forClass(String.class);
        verify(imageStoragePort).upload(
                keyCaptor.capture(),
                any(InputStream.class),
                eq(3L),
                eq("image/png")
        );
        assertTrue(keyCaptor.getValue().startsWith("users/user-1/avatar-"));
        assertTrue(keyCaptor.getValue().endsWith(".png"));
        verify(imageStoragePort).delete("users/user-1/old.png");
    }

    @Test
    @DisplayName("Atualização de foto deve rejeitar formato não suportado sem enviar nada ao storage")
    void updateProfilePhotoShouldRejectInvalidType() {
        User user = consumer("user-1", "Ana Clara", "ana@example.com");
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        byte[] bytes = {1, 2, 3};

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> userService.updateProfilePhoto(
                        "user-1",
                        new ImageUploadCommand("avatar.gif", "image/gif", bytes.length, new ByteArrayInputStream(bytes))
                )
        );

        assertEquals("INVALID_IMAGE_TYPE", ex.getCode());
        verifyNoInteractions(imageStoragePort);
        verify(userRepository, never()).save(any());
    }

    @Test
    @DisplayName("Atualização de foto deve rejeitar arquivo maior que 5 MB")
    void updateProfilePhotoShouldRejectTooLargeFile() {
        User user = consumer("user-1", "Ana Clara", "ana@example.com");
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));
        byte[] bytes = new byte[(int) ImageUploadSupport.MAX_IMAGE_SIZE_BYTES + 1];

        BadRequestException ex = assertThrows(
                BadRequestException.class,
                () -> userService.updateProfilePhoto(
                        "user-1",
                        new ImageUploadCommand("avatar.png", "image/png", bytes.length, new ByteArrayInputStream(bytes))
                )
        );

        assertEquals("IMAGE_TOO_LARGE", ex.getCode());
        verifyNoInteractions(imageStoragePort);
        verify(userRepository, never()).save(any());
    }

    // ── Autorização ──────────────────────────────────────────────────────

    @Test
    @DisplayName("Atualização deve buscar o usuário somente pelo ID do token e nunca alterar terceiros")
    void updateProfileShouldOnlyTouchAuthenticatedUser() {
        User owner = consumer("user-1", "Dono", "dono@example.com");
        when(userRepository.findById("user-1")).thenReturn(Optional.of(owner));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        userService.updateProfile("user-1", new UpdateProfileCommand("Dono Atualizado"));

        verify(userRepository).findById("user-1");
        verify(userRepository, never()).findById("user-2");
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        assertEquals("user-1", captor.getValue().getId());
    }

    private static User consumer(String id, String name, String email) {
        return User.builder()
                .id(id)
                .name(name)
                .email(email)
                .passwordHash("hash")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .createdAt(FIXED_NOW)
                .updatedAt(FIXED_NOW)
                .build();
    }
}

