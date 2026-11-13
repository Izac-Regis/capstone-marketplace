package com.capstone.marketplace.presentation.dto.category;

import java.time.Instant;

public record CategoryResponse(
        String id,
        String name,
        String slug,
        String description,
        Instant createdAt
) {
}

