package com.capstone.marketplace.presentation.dto.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;

import java.math.BigDecimal;

public record ProductPatchRequest(
        String name,

        String description,

        @DecimalMin(value = "0.01", message = "O preço deve ser maior que zero.")
        BigDecimal price,

        @Min(value = 0, message = "O estoque não pode ser negativo.")
        Integer stock,

        Boolean isActive
) {
}
