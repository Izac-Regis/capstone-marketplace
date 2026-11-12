package com.capstone.marketplace.application.security;

import com.capstone.marketplace.domain.exception.ForbiddenException;

public final class OwnershipGuard {

    private OwnershipGuard() {
    }

    public static void requireOwner(String authenticatedUserId, String resourceOwnerId) {
        if (authenticatedUserId == null
                || authenticatedUserId.isBlank()
                || !authenticatedUserId.equals(resourceOwnerId)) {
            throw new ForbiddenException(
                    "USER_ACCESS_DENIED",
                    "Você não tem permissão para acessar ou alterar dados de outro usuário."
            );
        }
    }
}
