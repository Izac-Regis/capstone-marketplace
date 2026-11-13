package com.capstone.marketplace.application.dto.seller;

import java.time.Instant;

public record SellerApplicationResult(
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

