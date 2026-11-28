package com.capstone.marketplace.application.dto.product;

import java.math.BigDecimal;

public record ProductFilter(
        String name,
        String category,
        String sellerId,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        Integer minRating
) {
}
