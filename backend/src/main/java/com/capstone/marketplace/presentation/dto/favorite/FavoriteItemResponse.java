package com.capstone.marketplace.presentation.dto.favorite;

import java.math.BigDecimal;

public record FavoriteItemResponse(
        String productId,
        String name,
        BigDecimal price,
        Boolean isActive
) {
}
