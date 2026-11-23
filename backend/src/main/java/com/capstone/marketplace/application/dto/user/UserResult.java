package com.capstone.marketplace.application.dto.user;

import java.time.Instant;

public record UserResult(
        String id,
        String name,
        String email,
        String role,
        Instant createdAt,
        String avatarUrl
) {
}
