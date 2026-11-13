package com.capstone.marketplace.presentation.dto.seller;

import java.time.Instant;

public record SellerApplicationResponse(
        String id,
        String userId,
        String applicantName,
        String storeName,
        String description,
        String status,
        String rejectionReason,
        String reviewedBy,
        Instant reviewedAt,
        Instant createdAt
) {
}

