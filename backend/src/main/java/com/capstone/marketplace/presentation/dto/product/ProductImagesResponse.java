package com.capstone.marketplace.presentation.dto.product;

import java.util.List;

public record ProductImagesResponse(
        String productId,
        List<String> images
) {
}
