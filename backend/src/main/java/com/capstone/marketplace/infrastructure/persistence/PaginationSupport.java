package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

public final class PaginationSupport {

    private PaginationSupport() {
    }

    public static PageRequest toPageRequest(PageQuery query) {
        if (query.sort() == null || query.sort().isBlank()) {
            return PageRequest.of(query.page(), query.size());
        }

        String[] parts = query.sort().split(",");
        Sort.Direction direction = parts.length > 1 && "desc".equalsIgnoreCase(parts[1])
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;

        return PageRequest.of(query.page(), query.size(), Sort.by(direction, parts[0]));
    }

    public static <T> PageResult<T> toPageResult(Page<T> page) {
        return new PageResult<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalPages(),
                page.getTotalElements()
        );
    }
}
