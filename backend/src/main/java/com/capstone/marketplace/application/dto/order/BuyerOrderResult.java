package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record BuyerOrderResult(
        String id,
        String requestStatus,
        String paymentStatus,
        List<BuyerOrderItemResult> itens,
        BigDecimal totalPrice,
        Instant createdAt
) {
}
