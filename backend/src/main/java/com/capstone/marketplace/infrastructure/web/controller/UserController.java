package com.capstone.marketplace.infrastructure.web.controller;

import com.capstone.marketplace.domain.service.UserService;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.infrastructure.web.dto.user.UpdatePasswordRequest;
import com.capstone.marketplace.infrastructure.web.dto.user.UpdateProfileRequest;
import com.capstone.marketplace.infrastructure.web.dto.user.UserRegisterRequest;
import com.capstone.marketplace.infrastructure.web.dto.user.UserResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/v1/users")
@RequiredArgsConstructor
@Tag(name = "Usuários", description = "Endpoints de gerenciamento e perfil de usuários")
public class UserController {

    private final UserService userService;

    @PostMapping
    @Operation(summary = "Cadastro de novo usuário", description = "Cadastra um consumidor com papel inicial CONSUMER")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody UserRegisterRequest request) {
        UserResponse response = userService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    @Operation(summary = "Consultar perfil do usuário autenticado")
    public ResponseEntity<UserResponse> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        UserResponse response = userService.getProfile(principal.getId());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/me")
    @Operation(summary = "Atualizar dados pessoais do usuário autenticado")
    public ResponseEntity<UserResponse> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request) {
        UserResponse response = userService.updateProfile(principal.getId(), request);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/me/password")
    @Operation(summary = "Atualizar senha do usuário autenticado")
    public ResponseEntity<UserResponse> updatePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdatePasswordRequest request) {
        UserResponse response = userService.updatePassword(principal.getId(), request);
        return ResponseEntity.ok(response);
    }
}
