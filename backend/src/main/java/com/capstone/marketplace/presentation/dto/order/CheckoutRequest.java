package com.capstone.marketplace.presentation.dto.order;

import jakarta.validation.constraints.NotBlank;

public record CheckoutRequest(
        @NotBlank(message = "O método de pagamento é obrigatório.")
        String paymentMethod
) {
}
