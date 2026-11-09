package com.capstone.marketplace.presentation.dto.product;

import com.capstone.marketplace.presentation.dto.jsonapi.PageLinks;
import com.capstone.marketplace.presentation.dto.jsonapi.PageMeta;

import java.util.List;

public record ProductListResponse(
        List<ProductResource> data,
        PageMeta meta,
        PageLinks links
) {
}
