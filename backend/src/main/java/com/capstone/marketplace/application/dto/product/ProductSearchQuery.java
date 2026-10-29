package com.capstone.marketplace.application.dto.product;

public record ProductSearchQuery(
        String search,
        String sellerId,
        int page,
        int size,
        String sort
) {
}
