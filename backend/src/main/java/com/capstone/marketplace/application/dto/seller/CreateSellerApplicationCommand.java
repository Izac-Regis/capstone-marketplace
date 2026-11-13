package com.capstone.marketplace.application.dto.seller;

public record CreateSellerApplicationCommand(
        String storeName,
        String description
) {
}

