package com.capstone.marketplace.application.dto.product;

import java.math.BigDecimal;

public record ProductDetailResult(
        String id,
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        Boolean active,
        SellerSummary seller
) {
}
