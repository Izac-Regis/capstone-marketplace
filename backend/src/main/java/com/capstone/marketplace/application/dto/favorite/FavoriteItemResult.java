package com.capstone.marketplace.application.dto.favorite;

import java.math.BigDecimal;

public record FavoriteItemResult(
        String productId,
        String name,
        BigDecimal price,
        Boolean active
) {
}
