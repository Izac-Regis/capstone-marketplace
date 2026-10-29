package com.capstone.marketplace.presentation.dto.order;

import com.fasterxml.jackson.annotation.JsonAlias;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record BuyerOrderResponse(
        String id,
        String requestStatus,
        String paymentStatus,

        @JsonAlias({"items"})
        List<BuyerOrderItemResponse> itens,

        BigDecimal totalPrice,
        Instant createdAt
) {
}
