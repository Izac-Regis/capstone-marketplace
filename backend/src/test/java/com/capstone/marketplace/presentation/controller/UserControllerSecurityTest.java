package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.usecase.UserUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.CustomUserDetailsService;
import com.capstone.marketplace.infrastructure.security.JwtAuthenticationFilter;
import com.capstone.marketplace.infrastructure.security.JwtTokenProvider;
import com.capstone.marketplace.infrastructure.security.SecurityConfig;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.exception.GlobalExceptionHandler;
import com.capstone.marketplace.presentation.dto.user.UserRegisterRequest;
import com.capstone.marketplace.presentation.dto.user.UserResponse;
import com.capstone.marketplace.presentation.mapper.UserWebMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = UserController.class)
@ContextConfiguration(classes = {UserController.class, SecurityConfig.class, JwtAuthenticationFilter.class, GlobalExceptionHandler.class})
class UserControllerSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserUseCase userUseCase;

    @MockitoBean
    private UserWebMapper mapper;

    @MockitoBean
    private JwtTokenProvider tokenProvider;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;


    @Test
    void rejectsProtectedRouteWithoutToken() throws Exception {
        mockMvc.perform(get("/v1/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.message").value("Token ausente, expirado ou inválido."));
    }

    @Test
    void allowsProtectedRouteWithValidToken() throws Exception {
        UserPrincipal principal = new UserPrincipal(activeUser());
        UserResult result = new UserResult(
                "id-1",
                "Gabriel",
                "user@example.com",
                "CONSUMER",
                Instant.parse("2026-01-01T00:00:00Z")
        );
        UserResponse response = new UserResponse(
                "id-1",
                "Gabriel",
                "user@example.com",
                "CONSUMER",
                Instant.parse("2026-01-01T00:00:00Z")
        );

        when(tokenProvider.validateToken("valid-token")).thenReturn(true);
        when(tokenProvider.getUserIdFromToken("valid-token")).thenReturn("id-1");
        when(customUserDetailsService.loadUserById("id-1")).thenReturn(principal);
        when(userUseCase.getProfile("id-1")).thenReturn(result);
        when(mapper.toResponse(result)).thenReturn(response);

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer valid-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("id-1"))
                .andExpect(jsonPath("$.role").value("CONSUMER"));
    }

    @Test
    void allowsRegistrationWithoutToken() throws Exception {
        RegisterUserCommand command = new RegisterUserCommand(
                "Gabriel",
                "user@example.com",
                "secret1"
        );
        UserResult result = new UserResult(
                "id-1",
                "Gabriel",
                "user@example.com",
                "CONSUMER",
                Instant.parse("2026-01-01T00:00:00Z")
        );
        UserResponse response = new UserResponse(
                "id-1",
                "Gabriel",
                "user@example.com",
                "CONSUMER",
                Instant.parse("2026-01-01T00:00:00Z")
        );

        when(mapper.toCommand(any(UserRegisterRequest.class))).thenReturn(command);
        when(userUseCase.register(command)).thenReturn(result);
        when(mapper.toResponse(result)).thenReturn(response);

        mockMvc.perform(post("/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Gabriel",
                                  "email": "user@example.com",
                                  "password": "secret1"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("id-1"));
    }

    @Test
    void rejectsInvalidRegistrationPayloadBeforeCallingUseCase() throws Exception {
        mockMvc.perform(post("/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "G",
                                  "email": "not-an-email",
                                  "password": "123"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        verifyNoInteractions(userUseCase);
    }

    private User activeUser() {
        return User.builder()
                .id("id-1")
                .name("Gabriel")
                .email("user@example.com")
                .passwordHash("hashed-password")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
    }
}
