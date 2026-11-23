package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.user.LoginResult;
import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.dto.user.UserSummary;
import com.capstone.marketplace.application.usecase.AuthUseCase;
import com.capstone.marketplace.application.usecase.UserUseCase;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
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
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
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
                .thenReturn(new UserResult("u-1", "Ana Clara", "ana@example.com", "CONSUMER", createdAt, null));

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
    @DisplayName("GET /v1/users/me deve retornar 401 UNAUTHORIZED quando o token Bearer for malformado")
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
                .thenReturn(new UserResult("u-1", "Ana Clara", "ana@example.com", "CONSUMER", Instant.now(), null));

        String token = jwtTokenProvider.generateToken("u-1", "ana@example.com", List.of("CONSUMER"));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-1"))
                .andExpect(jsonPath("$.email").value("ana@example.com"))
                .andExpect(jsonPath("$.role").value("CONSUMER"))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        verify(userUseCase).getProfile("u-1");
    }

    @Test
    @DisplayName("GET /v1/users/me deve retornar apenas os dados do usuário dono do token")
    void getProfileShouldReturnOnlyAuthenticatedUserData() throws Exception {
        User ana = user("u-1", "Ana Clara", "ana@example.com");
        User bruno = user("u-2", "Bruno Lima", "bruno@example.com");
        String anaToken = tokenFor(ana);
        String brunoToken = tokenFor(bruno);

        when(userUseCase.getProfile("u-1"))
                .thenReturn(new UserResult("u-1", "Ana Clara", "ana@example.com", "CONSUMER", Instant.now(), null));
        when(userUseCase.getProfile("u-2"))
                .thenReturn(new UserResult("u-2", "Bruno Lima", "bruno@example.com", "CONSUMER", Instant.now(), null));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + anaToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-1"))
                .andExpect(jsonPath("$.email").value("ana@example.com"));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + brunoToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-2"))
                .andExpect(jsonPath("$.email").value("bruno@example.com"));

        verify(userUseCase).getProfile("u-1");
        verify(userUseCase).getProfile("u-2");
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve atualizar o perfil do usuário autenticado")
    void updateProfileShouldReturn200WithUpdatedData() throws Exception {
        User ana = user("u-1", "Ana Clara", "ana@example.com");
        String token = tokenFor(ana);
        when(userUseCase.updateProfile(eq("u-1"), any(UpdateProfileCommand.class)))
                .thenReturn(new UserResult("u-1", "Ana Silva", "ana@example.com", "CONSUMER", Instant.now(), null));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ana Silva"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-1"))
                .andExpect(jsonPath("$.name").value("Ana Silva"))
                .andExpect(jsonPath("$.email").value("ana@example.com"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        ArgumentCaptor<UpdateProfileCommand> captor = ArgumentCaptor.forClass(UpdateProfileCommand.class);
        verify(userUseCase).updateProfile(eq("u-1"), captor.capture());
        assertEquals("Ana Silva", captor.getValue().name());
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve retornar 400 VALIDATION_ERROR quando o nome for inválido")
    void updateProfileShouldReturn400WhenNameInvalid() throws Exception {
        User ana = user("u-1", "Ana Clara", "ana@example.com");
        String token = tokenFor(ana);

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"A"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        verify(userUseCase, never()).updateProfile(any(), any());
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve retornar 401 quando o token estiver ausente")
    void updateProfileShouldReturn401WithoutToken() throws Exception {
        mockMvc.perform(patch("/v1/users/me")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ana Silva"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve retornar 404 USER_NOT_FOUND quando o usuário não existir")
    void updateProfileShouldReturn404WhenUserNotFound() throws Exception {
        User ana = user("u-1", "Ana Clara", "ana@example.com");
        String token = tokenFor(ana);
        when(userUseCase.updateProfile(eq("u-1"), any(UpdateProfileCommand.class)))
                .thenThrow(new ResourceNotFoundException("USER_NOT_FOUND", "Usuário não encontrado."));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ana Silva"}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("USER_NOT_FOUND"));
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve retornar 403 USER_ACCESS_DENIED ao tentar alterar terceiros")
    void updateProfileShouldReturn403WhenForbidden() throws Exception {
        User ana = user("u-1", "Ana Clara", "ana@example.com");
        String token = tokenFor(ana);
        when(userUseCase.updateProfile(eq("u-1"), any(UpdateProfileCommand.class)))
                .thenThrow(new ForbiddenException(
                        "USER_ACCESS_DENIED",
                        "Você não tem permissão para acessar ou alterar dados de outro usuário."
                ));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ana Silva"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("USER_ACCESS_DENIED"));
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve ignorar id de terceiro enviado no body")
    void updateProfileShouldIgnoreForeignUserIdInBody() throws Exception {
        User ana = user("u-1", "Ana Clara", "ana@example.com");
        String token = tokenFor(ana);
        when(userUseCase.updateProfile(eq("u-1"), any(UpdateProfileCommand.class)))
                .thenReturn(new UserResult("u-1", "Ana Silva", "ana@example.com", "CONSUMER", Instant.now(), null));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"id":"u-2","userId":"u-2","name":"Ana Silva"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-1"));

        ArgumentCaptor<UpdateProfileCommand> captor = ArgumentCaptor.forClass(UpdateProfileCommand.class);
        verify(userUseCase).updateProfile(eq("u-1"), captor.capture());
        assertEquals("Ana Silva", captor.getValue().name());
    }

    @Test
    @DisplayName("PATCH /v1/users/me/photo deve enviar o arquivo do token autenticado e devolver a nova URL")
    void updateProfilePhotoShouldUseAuthenticatedUser() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        String avatarUrl = "http://storage.test/bucket/users/u-1/avatar.png";
        when(userUseCase.updateProfilePhoto(eq("u-1"), any(ImageUploadCommand.class)))
                .thenReturn(new UserResult("u-1", "Ana Clara", "ana@example.com", "CONSUMER", Instant.now(), avatarUrl));
        MockMultipartFile file = new MockMultipartFile(
                "file", "avatar.png", "image/png", new byte[]{1, 2, 3});

        mockMvc.perform(multipart("/v1/users/me/photo")
                        .file(file)
                        .with(request -> {
                            request.setMethod("PATCH");
                            return request;
                        })
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-1"))
                .andExpect(jsonPath("$.avatarUrl").value(avatarUrl));

        ArgumentCaptor<ImageUploadCommand> captor = ArgumentCaptor.forClass(ImageUploadCommand.class);
        verify(userUseCase).updateProfilePhoto(eq("u-1"), captor.capture());
        assertEquals("avatar.png", captor.getValue().originalFilename());
        assertEquals("image/png", captor.getValue().contentType());
        assertEquals(3L, captor.getValue().size());
    }

    // ── Consulta (GET /v1/users/me) ──────────────────────────────────────

    @Test
    @DisplayName("GET /v1/users/me deve retornar 404 USER_NOT_FOUND quando o usuário do token não existir mais no domínio")
    void getProfileShouldReturn404WhenUserNotFound() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        when(userUseCase.getProfile("u-1"))
                .thenThrow(new ResourceNotFoundException("USER_NOT_FOUND", "Usuário não encontrado."));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("USER_NOT_FOUND"))
                .andExpect(jsonPath("$.path").value("/v1/users/me"));
    }

    @Test
    @DisplayName("GET /v1/users/me deve retornar 403 USER_ACCESS_DENIED quando o recurso não pertencer ao token")
    void getProfileShouldReturn403WhenForbidden() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        when(userUseCase.getProfile("u-1"))
                .thenThrow(new ForbiddenException(
                        "USER_ACCESS_DENIED",
                        "Você não tem permissão para acessar ou alterar dados de outro usuário."
                ));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("USER_ACCESS_DENIED"))
                .andExpect(jsonPath("$.id").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist());
    }

    @Test
    @DisplayName("GET /v1/users/me deve ignorar parâmetros id/userId da query e usar apenas o ID do token")
    void getProfileShouldIgnoreUserIdFromQueryString() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        when(userUseCase.getProfile("u-1"))
                .thenReturn(new UserResult("u-1", "Ana Clara", "ana@example.com", "CONSUMER", Instant.now(), null));

        mockMvc.perform(get("/v1/users/me")
                        .param("id", "u-2")
                        .param("userId", "u-2")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-1"));

        verify(userUseCase).getProfile("u-1");
        verify(userUseCase, never()).getProfile("u-2");
    }

    // ── Autorização (token JWT) ──────────────────────────────────────────

    @Test
    @DisplayName("GET /v1/users/me deve retornar 401 quando o token JWT estiver expirado")
    void getProfileShouldReturn401WhenTokenExpired() throws Exception {
        String expiredToken = expiredTokenFor("u-1", "ana@example.com");

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(userUseCase);
    }

    @Test
    @DisplayName("GET /v1/users/me deve retornar 401 quando o token for assinado com outra chave")
    void getProfileShouldReturn401WhenTokenSignedWithForeignKey() throws Exception {
        JwtTokenProvider foreignProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(foreignProvider, "jwtSecret", "outra-chave-secreta-de-um-atacante-com-mais-de-32-bytes");
        ReflectionTestUtils.setField(foreignProvider, "jwtExpirationMs", 60_000L);
        foreignProvider.init();
        String forgedToken = foreignProvider.generateToken("u-1", "ana@example.com", List.of("SELLER"));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + forgedToken))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(userUseCase);
    }

    @Test
    @DisplayName("GET /v1/users/me deve retornar 401 quando o header Authorization não usar o esquema Bearer")
    void getProfileShouldReturn401WhenAuthorizationSchemeIsNotBearer() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Basic " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(userUseCase);
    }

    @Test
    @DisplayName("GET /v1/users/me deve retornar 401 quando o token for válido mas o usuário não existir mais")
    void getProfileShouldReturn401WhenTokenUserNoLongerExists() throws Exception {
        when(customUserDetailsService.loadUserById("u-removido"))
                .thenThrow(new UsernameNotFoundException("Usuário não encontrado com ID: u-removido"));
        String token = jwtTokenProvider.generateToken("u-removido", "removido@example.com", List.of("CONSUMER"));

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(userUseCase);
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve retornar 401 quando o token JWT estiver expirado, sem alterar dados")
    void updateProfileShouldReturn401WhenTokenExpired() throws Exception {
        String expiredToken = expiredTokenFor("u-1", "ana@example.com");

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + expiredToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Ana Silva"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(userUseCase);
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve repassar ao caso de uso apenas o ID do token de cada usuário")
    void updateProfileShouldUseIdFromEachToken() throws Exception {
        String anaToken = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        String brunoToken = tokenFor(user("u-2", "Bruno Lima", "bruno@example.com"));
        when(userUseCase.updateProfile(eq("u-1"), any(UpdateProfileCommand.class)))
                .thenReturn(new UserResult("u-1", "Ana Silva", "ana@example.com", "CONSUMER", Instant.now(), null));
        when(userUseCase.updateProfile(eq("u-2"), any(UpdateProfileCommand.class)))
                .thenReturn(new UserResult("u-2", "Bruno Souza", "bruno@example.com", "CONSUMER", Instant.now(), null));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + anaToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"id":"u-2","name":"Ana Silva"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-1"));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + brunoToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"id":"u-1","name":"Bruno Souza"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("u-2"));

        verify(userUseCase).updateProfile(eq("u-1"), eq(new UpdateProfileCommand("Ana Silva")));
        verify(userUseCase).updateProfile(eq("u-2"), eq(new UpdateProfileCommand("Bruno Souza")));
    }

    // ── Atualização (PATCH /v1/users/me) ─────────────────────────────────

    @Test
    @DisplayName("PATCH /v1/users/me deve ignorar campos fora da allowlist (role, email, password, status)")
    void updateProfileShouldIgnoreNonAllowlistedFields() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        when(userUseCase.updateProfile(eq("u-1"), any(UpdateProfileCommand.class)))
                .thenReturn(new UserResult("u-1", "Ana Silva", "ana@example.com", "CONSUMER", Instant.now(), null));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Ana Silva",
                                  "role": "SELLER",
                                  "roles": ["ADMIN"],
                                  "email": "outro@example.com",
                                  "password": "novaSenha123",
                                  "passwordHash": "hash-forjado",
                                  "status": "SUSPENDED"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("CONSUMER"))
                .andExpect(jsonPath("$.email").value("ana@example.com"));

        verify(userUseCase).updateProfile("u-1", new UpdateProfileCommand("Ana Silva"));
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve retornar 400 VALIDATION_ERROR quando o nome estiver ausente")
    void updateProfileShouldReturn400WhenNameMissing() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.details[?(@.field == 'name')]").exists());

        verify(userUseCase, never()).updateProfile(any(), any());
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve retornar 400 VALIDATION_ERROR quando o nome exceder 120 caracteres")
    void updateProfileShouldReturn400WhenNameTooLong() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        String longName = "a".repeat(121);

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + longName + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.details[?(@.field == 'name')]").exists());

        verify(userUseCase, never()).updateProfile(any(), any());
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve aceitar nome com exatamente 120 caracteres")
    void updateProfileShouldAcceptNameWithMaxLength() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        String maxName = "a".repeat(120);
        when(userUseCase.updateProfile(eq("u-1"), any(UpdateProfileCommand.class)))
                .thenReturn(new UserResult("u-1", maxName, "ana@example.com", "CONSUMER", Instant.now(), null));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + maxName + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value(maxName));
    }

    @Test
    @DisplayName("PATCH /v1/users/me deve propagar 400 INVALID_NAME vindo da regra de negócio")
    void updateProfileShouldReturn400WhenBusinessRuleRejectsName() throws Exception {
        String token = tokenFor(user("u-1", "Ana Clara", "ana@example.com"));
        when(userUseCase.updateProfile(eq("u-1"), any(UpdateProfileCommand.class)))
                .thenThrow(new BadRequestException("INVALID_NAME", "O nome deve ter entre 2 e 120 caracteres."));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"  a  "}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_NAME"));
    }

    private User user(String id, String name, String email) {
        return User.builder()
                .id(id)
                .name(name)
                .email(email)
                .passwordHash("hash")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
    }

    private String tokenFor(User user) {
        when(customUserDetailsService.loadUserById(user.getId())).thenReturn(new UserPrincipal(user));
        return jwtTokenProvider.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRoles().stream().map(Enum::name).toList()
        );
    }

    /**
     * Gera um token assinado com a mesma chave da aplicação, porém já expirado.
     */
    private String expiredTokenFor(String userId, String email) {
        JwtTokenProvider expiredProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(expiredProvider, "jwtSecret", ReflectionTestUtils.getField(jwtTokenProvider, "jwtSecret"));
        ReflectionTestUtils.setField(expiredProvider, "jwtExpirationMs", -60_000L);
        expiredProvider.init();
        return expiredProvider.generateToken(userId, email, List.of("CONSUMER"));
    }
}
