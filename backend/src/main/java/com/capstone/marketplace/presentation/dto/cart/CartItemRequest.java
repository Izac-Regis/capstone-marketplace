package com.capstone.marketplace.presentation.dto.cart;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CartItemRequest(
        @NotBlank(message = "O ID do produto é obrigatório.")
        String productId,

        @NotNull(message = "A quantidade é obrigatória.")
        @Min(value = 1, message = "A quantidade deve ser de no mínimo 1.")
        Integer quantity
) {
}
