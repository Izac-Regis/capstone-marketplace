package com.capstone.marketplace.presentation.dto.product;

import java.math.BigDecimal;

public record ProductCreateResponse(
        String id,
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        Boolean isActive,
        String sellerId
) {
}
