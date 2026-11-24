package com.capstone.marketplace.presentation.dto.order;

import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;

public record CheckoutRequest(
        @NotBlank(message = "O método de pagamento é obrigatório.")
        String paymentMethod,
        BigDecimal expectedTotal,
        Boolean simulateFailure
) {
    public CheckoutRequest(String paymentMethod) {
        this(paymentMethod, null, false);
    }
}
