package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.dto.user.UserSummary;
import com.capstone.marketplace.application.usecase.AuthUseCase;
import com.capstone.marketplace.application.usecase.UserUseCase;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.UnauthorizedException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.CustomUserDetailsService;
import com.capstone.marketplace.infrastructure.security.JwtAuthenticationFilter;
import com.capstone.marketplace.infrastructure.security.JwtTokenProvider;
import com.capstone.marketplace.infrastructure.security.SecurityConfig;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.exception.GlobalExceptionHandler;
import com.capstone.marketplace.presentation.mapper.UserWebMapperImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AuthController.class, UserController.class})
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtTokenProvider.class,
        UserWebMapperImpl.class,
        GlobalExceptionHandler.class
})
class AuthAndUserControllerWebTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @MockitoBean
    private AuthUseCase authUseCase;

    @MockitoBean
    private UserUseCase userUseCase;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    @DisplayName("POST /v1/users (público) deve retornar 201 Created com dados do usuário cadastrado")
    void registerShouldReturn201Created() throws Exception {
        Instant createdAt = Instant.parse("2026-01-15T12:00:00Z");
        when(userUseCase.register(any(RegisterUserCommand.class)))
                .thenReturn(new UserResult("u-1", "Ana Clara", "ana@example.com", "CONSUMER", createdAt));

        mockMvc.perform(post("/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ana Clara","email":"ana@example.com","password":"password123"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("u-1"))
                .andExpect(jsonPath("$.name").value("Ana Clara"))
                .andExpect(jsonPath("$.email").value("ana@example.com"))
                .andExpect(jsonPath("$.role").value("CONSUMER"))
                .andExpect(jsonPath("$.createdAt").value("2026-01-15T12:00:00Z"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    @DisplayName("POST /v1/users deve retornar 400 VALIDATION_ERROR quando payload for inválido")
    void registerShouldReturn400WhenPayloadInvalid() throws Exception {
        mockMvc.perform(post("/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"A","email":"email-invalido","password":"123"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.details").isArray());
    }

    @Test
    @DisplayName("POST /v1/users deve validar e-mail e tamanho mínimo da senha")
    void registerShouldRejectInvalidEmailAndShortPassword() throws Exception {
        mockMvc.perform(post("/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ana Clara","email":"email-invalido","password":"123"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.details[?(@.field == 'email')]").exists())
                .andExpect(jsonPath("$.details[?(@.field == 'password')]").exists());
    }

    @Test
    @DisplayName("POST /v1/users deve retornar 409 EMAIL_ALREADY_EXISTS quando e-mail já existir")
    void registerShouldReturn409WhenEmailDuplicated() throws Exception {
        when(userUseCase.register(any()))
                .thenThrow(new ConflictException("EMAIL_ALREADY_EXISTS", "Já existe um usuário cadastrado com este e-mail."));

        mockMvc.perform(post("/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ana Clara","email":"ana@example.com","password":"password123"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_EXISTS"));
    }

    @Test
    @DisplayName("POST /v1/auth/login (público) deve retornar 200 OK com token Bearer e dados do usuário")
    void loginShouldReturn200WithBearerToken() throws Exception {
        Instant expiresAt = Instant.parse("2026-01-16T12:00:00Z");
        UserSummary summary = new UserSummary("u-1", "Ana Clara", "ana@example.com", "CONSUMER");
        when(authUseCase.login(any()))
                .thenReturn(new LoginResult("jwt.token.valido", "Bearer", expiresAt, summary));

        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"ana@example.com","password":"password123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("jwt.token.valido"))
                .andExpect(jsonPath("$.tipoToken").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value("2026-01-16T12:00:00Z"))
                .andExpect(jsonPath("$.user.id").value("u-1"))
                .andExpect(jsonPath("$.user.role").value("CONSUMER"));
    }

    @Test
    @DisplayName("POST /v1/auth/login deve retornar 401 INVALID_CREDENTIALS quando credenciais forem inválidas")
    void loginShouldReturn401WhenCredentialsInvalid() throws Exception {
        when(authUseCase.login(any()))
                .thenThrow(new UnauthorizedException("INVALID_CREDENTIALS", "Credenciais inválidas."));

        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"ana@example.com","password":"errada"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    @DisplayName("POST /v1/auth/login deve retornar 403 USER_INACTIVE quando conta estiver inativa/suspensa")
    void loginShouldReturn403WhenUserInactive() throws Exception {
        when(authUseCase.login(any()))
                .thenThrow(new ForbiddenException("USER_INACTIVE", "Usuário inativo ou suspenso."));

        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"ana@example.com","password":"password123"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("USER_INACTIVE"));
    }

    @Test
    @DisplayName("POST /v1/auth/login deve retornar 400 VALIDATION_ERROR quando campos obrigatórios faltarem")
    void loginShouldReturn400WhenRequestInvalid() throws Exception {
        mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"","password":""}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    @DisplayName("GET /v1/users/me deve retornar 401 UNAUTHORIZED quando token estiver ausente ou inválido")
    void getProfileShouldReturn401WithoutValidToken() throws Exception {
        mockMvc.perform(get("/v1/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer token.invalido"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    @DisplayName("GET /v1/users/me deve autenticar via JWT Bearer e retornar 200 OK com o perfil do usuário")
    void getProfileShouldRejectInvalidBearerToken() throws Exception {
        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer token.invalido.aqui"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    @DisplayName("GET /v1/users/me deve autenticar via JWT válido e retornar 200 OK com o perfil do usuário")
    void getProfileShouldReturn200WithValidBearerToken() throws Exception {
        User domainUser = User.builder()
                .id("u-1")
                .name("Ana Clara")
                .email("ana@example.com")
                .passwordHash("hash")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
        when(customUserDetailsService.loadUserById("u-1")).thenReturn(new UserPrincipal(domainUser));
        when(userUseCase.getProfile("u-1"))
                .thenReturn(new UserResult("u-1", "Ana Clara", "ana@example.com", "CONSUMER", Instant.now()));

        String token = jwtTokenProvider.generateToken("u-1", "ana@example.com", List.of("CONSUMER"));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-1"))
                .andExpect(jsonPath("$.email").value("ana@example.com"))
                .andExpect(jsonPath("$.role").value("CONSUMER"));
    }
}
