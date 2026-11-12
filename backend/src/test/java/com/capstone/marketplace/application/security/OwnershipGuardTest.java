package com.capstone.marketplace.application.security;

import com.capstone.marketplace.domain.exception.ForbiddenException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class OwnershipGuardTest {

    @Test
    @DisplayName("Deve permitir acesso quando o usuário autenticado é o dono do recurso")
    void shouldAllowOwner() {
        assertDoesNotThrow(() -> OwnershipGuard.requireOwner("user-1", "user-1"));
    }

    @Test
    @DisplayName("Deve retornar 403 quando o usuário autenticado tentar acessar recurso de terceiro")
    void shouldRejectDifferentOwner() {
        ForbiddenException ex = assertThrows(
                ForbiddenException.class,
                () -> OwnershipGuard.requireOwner("user-1", "user-2")
        );

        assertEquals("USER_ACCESS_DENIED", ex.getCode());
    }

    @Test
    @DisplayName("Deve retornar 403 quando não houver usuário autenticado")
    void shouldRejectMissingAuthenticatedUser() {
        ForbiddenException ex = assertThrows(
                ForbiddenException.class,
                () -> OwnershipGuard.requireOwner(null, "user-2")
        );

        assertEquals("USER_ACCESS_DENIED", ex.getCode());
    }

    @ParameterizedTest(name = "[{index}] usuário autenticado \"{0}\" deve ser rejeitado")
    @ValueSource(strings = {"", "   "})
    @DisplayName("Deve retornar 403 quando o ID do usuário autenticado estiver em branco")
    void shouldRejectBlankAuthenticatedUser(String authenticatedUserId) {
        ForbiddenException ex = assertThrows(
                ForbiddenException.class,
                () -> OwnershipGuard.requireOwner(authenticatedUserId, authenticatedUserId)
        );

        assertEquals("USER_ACCESS_DENIED", ex.getCode());
    }

    @Test
    @DisplayName("Deve retornar 403 quando o recurso não tiver dono definido")
    void shouldRejectResourceWithoutOwner() {
        ForbiddenException ex = assertThrows(
                ForbiddenException.class,
                () -> OwnershipGuard.requireOwner("user-1", null)
        );

        assertEquals("USER_ACCESS_DENIED", ex.getCode());
    }

    @Test
    @DisplayName("A comparação de dono deve ser exata (sensível a maiúsculas e espaços)")
    void shouldCompareOwnerIdsExactly() {
        assertThrows(ForbiddenException.class, () -> OwnershipGuard.requireOwner("user-1", "USER-1"));
        assertThrows(ForbiddenException.class, () -> OwnershipGuard.requireOwner("user-1", " user-1"));
    }
}
