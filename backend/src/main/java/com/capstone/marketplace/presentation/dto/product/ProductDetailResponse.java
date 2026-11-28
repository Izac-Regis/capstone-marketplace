package com.capstone.marketplace.presentation.dto.product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProductDetailResponse(
        String id,
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        Boolean isActive,
        List<String> images,
        String category,
        Instant createdAt,
        ProductSellerSummary seller,
        Double ratingAverage,
        Integer ratingCount
) {
}
