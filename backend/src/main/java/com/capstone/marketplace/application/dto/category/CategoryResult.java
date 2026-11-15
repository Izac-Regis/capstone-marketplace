package com.capstone.marketplace.application.dto.category;

import java.time.Instant;

public record CategoryResult(
        String id,
        String name,
        String slug,
        String description,
        Instant createdAt
) {
}

