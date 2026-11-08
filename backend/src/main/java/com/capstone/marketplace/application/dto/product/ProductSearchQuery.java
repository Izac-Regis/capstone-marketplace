package com.capstone.marketplace.application.dto.product;

import java.util.List;

public record ProductSearchQuery(
        ProductFilter filter,
        List<SortCriteria> sort,
        int page,
        int size
) {
}
