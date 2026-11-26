package com.capstone.marketplace.presentation.dto.review;

import java.time.Instant;

public record ReviewResponse(
        String id,
        String productId,
        ReviewAuthorSummary author,
        Integer rate,
        String comment,
        Integer relevant,
        boolean votedByUser,
        Instant createdAt
) {
}
