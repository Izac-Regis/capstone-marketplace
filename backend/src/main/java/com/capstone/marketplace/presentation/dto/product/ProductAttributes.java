package com.capstone.marketplace.presentation.dto.product;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProductAttributes(
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        String category,
        List<String> images,
        Instant createdAt,
        Double ratingAverage,
        Integer ratingCount
) {
}
