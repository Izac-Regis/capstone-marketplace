package com.capstone.marketplace.application.dto.product;

import java.util.List;

public record ProductImagesResult(
        String productId,
        List<String> images
) {
}
