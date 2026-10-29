package com.capstone.marketplace.application.dto.common;

import java.util.List;

public record PageResult<T>(
        List<T> content,
        int currentPage,
        int pageSize,
        int totalPages,
        long totalElements
) {
}
