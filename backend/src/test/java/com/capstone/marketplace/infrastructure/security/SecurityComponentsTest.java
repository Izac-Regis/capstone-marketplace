package com.capstone.marketplace.infrastructure.security;

import com.capstone.marketplace.application.port.TokenIssuer;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.UserRepository;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SecurityComponentsTest {

    private JwtTokenProvider tokenProvider;

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(tokenProvider, "jwtSecret", "test-secret-key-with-more-than-32-bytes-length-2026");
        ReflectionTestUtils.setField(tokenProvider, "jwtExpirationMs", 60_000L);
        tokenProvider.init();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("JwtTokenProvider deve emitir token válido e extrair o ID do usuário (subject)")
    void jwtTokenProviderShouldIssueAndValidateToken() {
        User user = User.builder()
                .id("user-42")
                .email("user42@example.com")
                .roles(List.of(User.Role.CONSUMER, User.Role.SELLER))
                .build();

        TokenIssuer.IssuedToken issued = tokenProvider.issue(user);

        assertNotNull(issued.token());
        assertTrue(issued.expiresAt().isAfter(Instant.now()));
        assertTrue(tokenProvider.validateToken(issued.token()));
        assertEquals("user-42", tokenProvider.getUserIdFromToken(issued.token()));
    }

    @Test
    @DisplayName("JwtTokenProvider deve suportar segredo curto (< 32 bytes) via padding e rejeitar tokens adulterados ou expirados")
    void jwtTokenProviderShouldRejectTamperedAndExpiredTokens() {
        JwtTokenProvider shortKeyProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(shortKeyProvider, "jwtSecret", "short-secret");
        ReflectionTestUtils.setField(shortKeyProvider, "jwtExpirationMs", -1_000L);
        shortKeyProvider.init();

        String expiredToken = shortKeyProvider.generateToken("u-1", "a@b.com", List.of("CONSUMER"));
        String validToken = tokenProvider.generateToken("u-1", "a@b.com", List.of("CONSUMER"));
        String[] tokenParts = validToken.split("\\.");
        String signature = tokenParts[2];
        char replacement = signature.charAt(0) == 'A' ? 'B' : 'A';
        tokenParts[2] = replacement + signature.substring(1);
        String tamperedToken = String.join(".", tokenParts);

        assertFalse(shortKeyProvider.validateToken(expiredToken));
        assertFalse(tokenProvider.validateToken(tamperedToken));
        assertFalse(tokenProvider.validateToken("token.invalido.aqui"));
        assertFalse(tokenProvider.validateToken(""));
    }

    @Test
    @DisplayName("BCryptPasswordHasher deve gerar hash irreversível e validar a senha correspondente")
    void bcryptPasswordHasherShouldHashAndMatch() {
        BCryptPasswordHasher hasher = new BCryptPasswordHasher(new BCryptPasswordEncoder());

        String hash = hasher.hash("MinhaSenhaForte!");

        assertNotEquals("MinhaSenhaForte!", hash);
        assertTrue(hasher.matches("MinhaSenhaForte!", hash));
        assertFalse(hasher.matches("OutraSenha", hash));
        assertFalse(hasher.matches(null, hash));
        assertFalse(hasher.matches("MinhaSenhaForte!", null));
    }

    @Test
    @DisplayName("UserPrincipal e CustomUserDetailsService devem refletir roles e status da conta")
    void userPrincipalAndDetailsServiceShouldExposeAuthoritiesAndAccountState() {
        UserRepository repo = mock(UserRepository.class);
        User user = User.builder()
                .id("u-9")
                .email("seller@example.com")
                .passwordHash("hash")
                .roles(List.of(User.Role.CONSUMER, User.Role.SELLER))
                .status(User.UserStatus.ACTIVE)
                .build();
        when(repo.findByEmailIgnoreCase("seller@example.com")).thenReturn(Optional.of(user));
        when(repo.findById("u-9")).thenReturn(Optional.of(user));
        when(repo.findById("missing")).thenReturn(Optional.empty());

        CustomUserDetailsService uds = new CustomUserDetailsService(repo);
        UserPrincipal principal = (UserPrincipal) uds.loadUserByUsername("seller@example.com");

        assertEquals("u-9", principal.getId());
        assertTrue(principal.hasRole(User.Role.SELLER));
        assertTrue(principal.isEnabled());
        assertTrue(principal.isAccountNonLocked());
        assertEquals("u-9", ((UserPrincipal) uds.loadUserById("u-9")).getId());
        assertThrows(UsernameNotFoundException.class, () -> uds.loadUserById("missing"));

        user.setStatus(User.UserStatus.SUSPENDED);
        assertFalse(new UserPrincipal(user).isAccountNonLocked());

        user.setStatus(User.UserStatus.INACTIVE);
        assertFalse(new UserPrincipal(user).isEnabled());
    }

    @Test
    @DisplayName("JwtAuthenticationFilter deve popular SecurityContext quando o header Bearer contiver JWT válido")
    void filterShouldPopulateSecurityContextWhenBearerTokenIsValid() throws Exception {
        User user = User.builder()
                .id("u-77")
                .email("auth@example.com")
                .passwordHash("hash")
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .build();
        UserRepository repo = mock(UserRepository.class);
        when(repo.findById("u-77")).thenReturn(Optional.of(user));

        CustomUserDetailsService uds = new CustomUserDetailsService(repo);
        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(tokenProvider, uds);

        String jwt = tokenProvider.generateToken("u-77", "auth@example.com", List.of("CONSUMER"));
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer " + jwt);
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertNotNull(auth);
        UserPrincipal principal = assertInstanceOf(UserPrincipal.class, auth.getPrincipal());
        assertEquals("u-77", principal.getId());
    }

    @Test
    @DisplayName("JwtAuthenticationFilter deve manter SecurityContext vazio quando token for ausente ou inválido")
    void filterShouldLeaveContextEmptyWhenTokenMissingOrInvalid() throws Exception {
        CustomUserDetailsService uds = new CustomUserDetailsService(mock(UserRepository.class));
        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(tokenProvider, uds);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer token-invalido");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertNull(SecurityContextHolder.getContext().getAuthentication());
    }
}
