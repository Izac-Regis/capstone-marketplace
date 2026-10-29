package com.capstone.marketplace.application.dto.cart;

import java.math.BigDecimal;
import java.util.List;

public record CartResult(
        String id,
        String userId,
        List<CartItemResult> items,
        BigDecimal totalPrice
) {
}
