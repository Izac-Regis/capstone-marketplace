package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.usecase.AuthUseCase;
import com.capstone.marketplace.presentation.dto.user.LoginRequest;
import com.capstone.marketplace.presentation.dto.user.LoginResponse;
import com.capstone.marketplace.presentation.mapper.UserWebMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Autenticação", description = "Endpoints de autenticação e geração de tokens")
public class AuthController {

    private final AuthUseCase authUseCase;
    private final UserWebMapper mapper;

    @PostMapping("/login")
    @Operation(summary = "Login de usuário", description = "Autentica usuário e retorna JWT Bearer token")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = mapper.toResponse(authUseCase.login(mapper.toCommand(request)));
        return ResponseEntity.ok(response);
    }
}
