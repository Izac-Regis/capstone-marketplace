package com.capstone.marketplace.integration;

import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Teste de integração ponta a ponta (Controller -> UseCase -> Service -> Repository -> MongoDB)
 * para consulta, atualização e autorização do perfil do usuário autenticado ({@code /v1/users/me}).
 *
 * <p>Usa Testcontainers com MongoDB 7; se o Docker não estiver disponível no ambiente local,
 * o teste é automaticamente ignorado ({@code disabledWithoutDocker = true}).</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Testcontainers(disabledWithoutDocker = true)
class UserProfileIntegrationTest {

    @Container
    static final MongoDBContainer MONGO = new MongoDBContainer("mongo:7.0");

    @DynamicPropertySource
    static void mongoProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", MONGO::getReplicaSetUrl);
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MongoTemplate mongoTemplate;

    private AuthenticatedUser ana;
    private AuthenticatedUser bruno;

    @BeforeEach
    void setUp() throws Exception {
        mongoTemplate.getDb().drop();
        ana = registerAndLogin("Ana Clara", "ana@example.com", "senhaDaAna123");
        bruno = registerAndLogin("Bruno Lima", "bruno@example.com", "senhaDoBruno123");
    }

    // ── Consulta ─────────────────────────────────────────────────────────

    @Test
    @DisplayName("Consulta: cada token deve retornar somente o perfil do seu próprio dono, sem dados sensíveis")
    void getProfileShouldReturnOnlyTokenOwnerData() throws Exception {
        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", bearer(ana)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(ana.id()))
                .andExpect(jsonPath("$.name").value("Ana Clara"))
                .andExpect(jsonPath("$.email").value("ana@example.com"))
                .andExpect(jsonPath("$.role").value("CONSUMER"))
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        mockMvc.perform(get("/v1/users/me")
                        .param("id", ana.id())
                        .header("Authorization", bearer(bruno)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(bruno.id()))
                .andExpect(jsonPath("$.email").value("bruno@example.com"));
    }

    // ── Atualização ──────────────────────────────────────────────────────

    @Test
    @DisplayName("Atualização: deve persistir o novo nome (com trim) e preservar e-mail, senha, papéis e status")
    void updateProfileShouldPersistNameAndPreserveOtherFields() throws Exception {
        User before = userRepository.findById(ana.id()).orElseThrow();

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", bearer(ana))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"  Ana Clara Souza  "}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(ana.id()))
                .andExpect(jsonPath("$.name").value("Ana Clara Souza"))
                .andExpect(jsonPath("$.email").value("ana@example.com"))
                .andExpect(jsonPath("$.role").value("CONSUMER"));

        User after = userRepository.findById(ana.id()).orElseThrow();
        assertEquals("Ana Clara Souza", after.getName());
        assertEquals(before.getEmail(), after.getEmail());
        assertEquals(before.getPasswordHash(), after.getPasswordHash());
        assertEquals(before.getRoles(), after.getRoles());
        assertEquals(before.getStatus(), after.getStatus());
        assertEquals(before.getCreatedAt(), after.getCreatedAt());
        assertNotNull(after.getUpdatedAt());
        assertFalse(after.getUpdatedAt().isBefore(before.getUpdatedAt()));

        // A consulta subsequente reflete a atualização
        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", bearer(ana)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Ana Clara Souza"));

        // A senha não foi alterada: o login continua funcionando com a senha original
        login("ana@example.com", "senhaDaAna123");
    }

    @Test
    @DisplayName("Atualização: nome inválido deve retornar 400 e não alterar o documento no MongoDB")
    void updateProfileWithInvalidNameShouldNotChangeData() throws Exception {
        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", bearer(ana))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"A"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", bearer(ana))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + "a".repeat(121) + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        assertEquals("Ana Clara", userRepository.findById(ana.id()).orElseThrow().getName());
    }

    // ── Autorização ──────────────────────────────────────────────────────

    @Test
    @DisplayName("Autorização: usuário não consegue alterar dados de terceiros nem escalar privilégios via body")
    void updateProfileShouldNotAllowChangingThirdPartyOrEscalatingPrivileges() throws Exception {
        User brunoBefore = userRepository.findById(bruno.id()).orElseThrow();

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", bearer(ana))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "id": "%s",
                                  "userId": "%s",
                                  "name": "Nome Alterado",
                                  "email": "invasor@example.com",
                                  "role": "SELLER",
                                  "roles": ["SELLER", "ADMIN"],
                                  "status": "SUSPENDED",
                                  "passwordHash": "hash-forjado"
                                }
                                """.formatted(bruno.id(), bruno.id())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(ana.id()))
                .andExpect(jsonPath("$.role").value("CONSUMER"))
                .andExpect(jsonPath("$.email").value("ana@example.com"));

        // Bruno permanece intacto
        User brunoAfter = userRepository.findById(bruno.id()).orElseThrow();
        assertEquals(brunoBefore.getName(), brunoAfter.getName());
        assertEquals(brunoBefore.getEmail(), brunoAfter.getEmail());
        assertEquals(brunoBefore.getUpdatedAt(), brunoAfter.getUpdatedAt());

        // Ana teve apenas o nome alterado, sem escalonamento de privilégios
        User anaAfter = userRepository.findById(ana.id()).orElseThrow();
        assertEquals("Nome Alterado", anaAfter.getName());
        assertEquals("ana@example.com", anaAfter.getEmail());
        assertEquals(List.of(User.Role.CONSUMER), anaAfter.getRoles());
        assertEquals(User.UserStatus.ACTIVE, anaAfter.getStatus());
        assertTrue(anaAfter.getPasswordHash().startsWith("$2a$"));
    }

    @Test
    @DisplayName("Autorização: sem token ou com token inválido deve retornar 401 e não alterar dados")
    void requestsWithoutValidTokenShouldReturn401AndNotChangeData() throws Exception {
        mockMvc.perform(get("/v1/users/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(patch("/v1/users/me")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Sem Token"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        String tamperedToken = tamperSignature(ana.token());
        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", "Bearer " + tamperedToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Token Adulterado"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        assertEquals("Ana Clara", userRepository.findById(ana.id()).orElseThrow().getName());
    }

    @Test
    @DisplayName("Autorização: token de usuário removido do banco deve retornar 401 na consulta e na atualização")
    void tokenOfRemovedUserShouldReturn401() throws Exception {
        mongoTemplate.remove(Query.query(Criteria.where("_id").is(ana.id())), "users");

        mockMvc.perform(get("/v1/users/me")
                        .header("Authorization", bearer(ana)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(patch("/v1/users/me")
                        .header("Authorization", bearer(ana))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Fantasma"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        assertTrue(userRepository.findById(ana.id()).isEmpty());
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private AuthenticatedUser registerAndLogin(String name, String email, String password) throws Exception {
        MvcResult registerResult = mockMvc.perform(post("/v1/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new RegisterPayload(name, email, password))))
                .andExpect(status().isCreated())
                .andReturn();
        String id = objectMapper.readTree(registerResult.getResponse().getContentAsString()).get("id").asText();
        return new AuthenticatedUser(id, login(email, password));
    }

    private String login(String email, String password) throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new LoginPayload(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode body = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        return body.get("token").asText();
    }

    private static String bearer(AuthenticatedUser user) {
        return "Bearer " + user.token();
    }

    /** Altera o primeiro caractere da assinatura, garantindo que ela deixe de ser válida. */
    private static String tamperSignature(String token) {
        int signatureStart = token.lastIndexOf('.') + 1;
        char original = token.charAt(signatureStart);
        char replacement = original == 'A' ? 'B' : 'A';
        return token.substring(0, signatureStart) + replacement + token.substring(signatureStart + 1);
    }

    private record AuthenticatedUser(String id, String token) {
    }

    private record RegisterPayload(String name, String email, String password) {
    }

    private record LoginPayload(String email, String password) {
    }
}
