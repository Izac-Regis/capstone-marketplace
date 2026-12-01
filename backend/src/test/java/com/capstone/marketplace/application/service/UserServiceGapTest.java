package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.user.UpdatePasswordCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.port.ImageStoragePort;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayInputStream;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceGapTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordHasher passwordHasher;
    @Mock
    private ImageStoragePort imageStoragePort;

    private final Clock clock = Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC);

    @Test
    void coversProfilePhotoUpdatePasswordAndHelpers() {
        UserService service = new UserService(userRepository, passwordHasher, imageStoragePort, clock);

        assertThrows(UnsupportedOperationException.class,
                () -> service.updatePassword("u1", new UpdatePasswordCommand("123456")));

        when(userRepository.findById("missing")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class,
                () -> service.updateProfilePhoto("missing",
                        new ImageUploadCommand("a.png", "image/png", 10L, new ByteArrayInputStream(new byte[]{1}))));

        User existing = User.builder()
                .id("u1").name("Ana").email("a@b.com")
                .roles(List.of(User.Role.ADMIN))
                .profile(User.Profile.builder().avatarUrl("http://cdn/old.png").build())
                .build();
        when(userRepository.findById("u1")).thenReturn(Optional.of(existing));
        when(imageStoragePort.upload(anyString(), any(), any(Long.class), anyString())).thenReturn("http://cdn/new.png");
        when(imageStoragePort.extractObjectKey("http://cdn/old.png")).thenReturn("users/u1/old.png");
        when(userRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var res = service.updateProfilePhoto("u1",
                new ImageUploadCommand("a.png", "image/png", 10L, new ByteArrayInputStream(new byte[]{1})));
        assertEquals("http://cdn/new.png", res.avatarUrl());
        assertEquals("ADMIN", res.role());
        verify(imageStoragePort).delete("users/u1/old.png");

        assertThrows(BadRequestException.class,
                () -> service.updateProfile("u1", new UpdateProfileCommand(null)));
        assertThrows(BadRequestException.class,
                () -> service.updateProfile("u1", new UpdateProfileCommand("A".repeat(121))));

        assertNull(UserService.normalizeEmail(null));
        assertNull(UserService.primaryRole(User.builder().roles(null).build()));
        assertNull(UserService.primaryRole(User.builder().roles(List.of()).build()));
        assertEquals("SELLER", UserService.primaryRole(User.builder().roles(List.of(User.Role.SELLER)).build()));
        assertEquals("CONSUMER", UserService.primaryRole(User.builder().roles(List.of(User.Role.CONSUMER)).build()));
    }
}
