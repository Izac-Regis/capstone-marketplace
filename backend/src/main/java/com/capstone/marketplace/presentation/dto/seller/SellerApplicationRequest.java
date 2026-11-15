package com.capstone.marketplace.presentation.dto.seller;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SellerApplicationRequest(
        @NotBlank(message = "O nome da loja é obrigatório.")
        @Size(min = 2, max = 120, message = "O nome da loja deve ter entre 2 e 120 caracteres.")
        String storeName,

        @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
        String description
) {
}

