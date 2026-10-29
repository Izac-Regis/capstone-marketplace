package com.capstone.marketplace.presentation.dto.product;

import java.math.BigDecimal;

public record ProductDetailResponse(
        String id,
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        Boolean isActive,
        ProductSellerSummary seller
) {
}
