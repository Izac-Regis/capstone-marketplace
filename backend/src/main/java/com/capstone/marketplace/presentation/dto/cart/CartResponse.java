package com.capstone.marketplace.presentation.dto.cart;

import java.math.BigDecimal;
import java.util.List;

public record CartResponse(
        String id,
        String userId,
        List<CartItemResponse> items,
        BigDecimal totalPrice
) {
}
