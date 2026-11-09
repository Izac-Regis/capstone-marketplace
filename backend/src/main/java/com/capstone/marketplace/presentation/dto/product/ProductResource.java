package com.capstone.marketplace.presentation.dto.product;

import com.capstone.marketplace.presentation.dto.jsonapi.ResourceIdentifier;

public record ProductResource(
        String type,
        String id,
        ProductAttributes attributes,
        Relationships relationships,
        Links links
) {
    public record Relationships(SellerData seller) {}

    public record SellerData(ResourceIdentifier data) {}

    public record Links(String self) {}
}
