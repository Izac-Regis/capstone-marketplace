package com.capstone.marketplace.application.dto.review;

import java.time.Instant;

public record ReviewResult(
        String id,
        String productId,
        ReviewAuthor author,
        Integer rate,
        String comment,
        Integer relevant,
        boolean votedByUser,
        Instant createdAt
) {
}
