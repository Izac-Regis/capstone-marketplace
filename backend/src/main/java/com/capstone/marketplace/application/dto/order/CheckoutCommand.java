package com.capstone.marketplace.application.dto.order;

import java.math.BigDecimal;

public record CheckoutCommand(
        String paymentMethod,
        BigDecimal expectedTotal,
        Boolean simulateFailure
) {
    public CheckoutCommand(String paymentMethod) {
        this(paymentMethod, null, false);
    }
}
