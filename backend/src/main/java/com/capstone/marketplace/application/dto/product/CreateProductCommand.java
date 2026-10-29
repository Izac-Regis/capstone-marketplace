package com.capstone.marketplace.application.dto.product;

import java.math.BigDecimal;

public record CreateProductCommand(
        String name,
        String description,
        BigDecimal price,
        Integer stock
) {
}
