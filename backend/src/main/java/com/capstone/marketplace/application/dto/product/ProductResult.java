package com.capstone.marketplace.application.dto.product;

import java.math.BigDecimal;

public record ProductResult(
        String id,
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        Boolean active,
        String sellerId
) {
}
