package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.usecase.UserUseCase;
import com.capstone.marketplace.presentation.dto.user.UpdatePasswordRequest;
import com.capstone.marketplace.presentation.dto.user.UpdateProfileRequest;
import com.capstone.marketplace.presentation.dto.user.UserRegisterRequest;
import com.capstone.marketplace.presentation.dto.user.UserResponse;
import com.capstone.marketplace.presentation.mapper.UserWebMapper;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;

@RestController
@RequestMapping("/v1/users")
@RequiredArgsConstructor
@Tag(name = "Usuários", description = "Endpoints de gerenciamento e perfil de usuários")
public class UserController {

    private final UserUseCase userUseCase;
    private final UserWebMapper mapper;

    @PostMapping
    @Operation(summary = "Cadastro de novo usuário", description = "Cadastra um consumidor com papel inicial CONSUMER")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody UserRegisterRequest request) {
        UserResponse response = mapper.toResponse(userUseCase.register(mapper.toCommand(request)));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    @Operation(summary = "Consultar perfil do usuário autenticado")
    public ResponseEntity<UserResponse> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        UserResponse response = mapper.toResponse(userUseCase.getProfile(principal.getId()));
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/me")
    @Operation(summary = "Atualizar dados pessoais do usuário autenticado")
    public ResponseEntity<UserResponse> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserResponse response = mapper.toResponse(userUseCase.updateProfile(principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.ok(response);
    }

    @PatchMapping(value = "/me/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Atualizar foto de perfil do usuário autenticado", description = "Aceita JPEG, PNG ou WebP (máx. 5 MB)")
    public ResponseEntity<UserResponse> updateProfilePhoto(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file) {
        try (InputStream content = file.getInputStream()) {
            ImageUploadCommand command = new ImageUploadCommand(
                    file.getOriginalFilename(),
                    file.getContentType(),
                    file.getSize(),
                    content
            );
            UserResponse response = mapper.toResponse(
                    userUseCase.updateProfilePhoto(principal.getId(), command));
            return ResponseEntity.ok(response);
        } catch (IOException ex) {
            throw new UncheckedIOException("Erro ao ler arquivo enviado.", ex);
        }
    }

    @PatchMapping("/me/password")
    @Operation(summary = "Atualizar senha do usuário autenticado")
    public ResponseEntity<UserResponse> updatePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdatePasswordRequest request) {
        UserResponse response = mapper.toResponse(userUseCase.updatePassword(principal.getId(), mapper.toCommand(request)));
        return ResponseEntity.ok(response);
    }
}
