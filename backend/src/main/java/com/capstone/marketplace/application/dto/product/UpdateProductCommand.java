package com.capstone.marketplace.application.dto.product;

import java.math.BigDecimal;

public record UpdateProductCommand(
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        Boolean active
) {
}
