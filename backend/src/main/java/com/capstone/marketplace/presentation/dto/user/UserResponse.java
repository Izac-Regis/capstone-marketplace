package com.capstone.marketplace.presentation.dto.user;

import java.time.Instant;

public record UserResponse(
        String id,
        String name,
        String email,
        String role,
        Instant createdAt,
        String avatarUrl
) {
}
