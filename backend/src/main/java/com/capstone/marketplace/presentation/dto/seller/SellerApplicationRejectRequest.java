package com.capstone.marketplace.presentation.dto.seller;

import jakarta.validation.constraints.Size;

public record SellerApplicationRejectRequest(
        @Size(max = 500, message = "O motivo deve ter no máximo 500 caracteres.")
        String reason
) {
}

