package com.capstone.marketplace.infrastructure.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class JwtTokenProviderTest {

    private static final String SECRET =
            "test-secret-key-that-is-long-enough-for-hmac-sha-256";

    private JwtTokenProvider tokenProvider;

    @BeforeEach
    void setUp() {
        tokenProvider = new JwtTokenProvider();
        ReflectionTestUtils.setField(tokenProvider, "jwtSecret", SECRET);
        ReflectionTestUtils.setField(tokenProvider, "jwtExpirationMs", 3_600_000L);
        tokenProvider.init();
    }

    @Test
    void generatesValidTokenContainingUserId() {
        String token = tokenProvider.generateToken(
                "id-1",
                "user@example.com",
                List.of("CONSUMER")
        );

        assertThat(token).isNotBlank();
        assertThat(tokenProvider.validateToken(token)).isTrue();
        assertThat(tokenProvider.getUserIdFromToken(token)).isEqualTo("id-1");
    }

    @Test
    void rejectsMalformedOrTamperedTokens() {
        String token = tokenProvider.generateToken(
                "id-1",
                "user@example.com",
                List.of("CONSUMER")
        );

        assertThat(tokenProvider.validateToken("not-a-jwt")).isFalse();
        assertThat(tokenProvider.validateToken(token + "tampered")).isFalse();
        assertThat(tokenProvider.validateToken(null)).isFalse();
    }

    @Test
    void rejectsExpiredToken() {
        ReflectionTestUtils.setField(tokenProvider, "jwtExpirationMs", -1_000L);

        String expired = tokenProvider.generateToken(
                "id-1",
                "user@example.com",
                List.of("CONSUMER")
        );

        assertThat(tokenProvider.validateToken(expired)).isFalse();
    }

    @Test
    void expirationInstantIsInTheFuture() {
        assertThat(tokenProvider.getExpirationInstant()).isAfter(Instant.now());
    }
}
