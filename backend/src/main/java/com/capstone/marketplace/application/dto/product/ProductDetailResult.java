package com.capstone.marketplace.application.dto.product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProductDetailResult(
        String id,
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        Boolean active,
        List<String> images,
        String category,
        Instant createdAt,
        SellerSummary seller,
        Double ratingAverage,
        Integer ratingCount
) {
}
