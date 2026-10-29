package com.capstone.marketplace.presentation.dto.common;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/**
 * Estrutura padronizada de paginação conforme seção 1.5 do contrato da API.
 */
public record PageResponse<T>(
        List<T> content,
        int currentPage,
        int pageSize,
        int totalPages,
        long totalElements
) {

    public static <E, D> PageResponse<D> of(Page<E> page, Function<E, D> mapper) {
        List<D> dtoList = page.getContent().stream().map(mapper).toList();
        return new PageResponse<>(
                dtoList,
                page.getNumber(),
                page.getSize(),
                page.getTotalPages(),
                page.getTotalElements()
        );
    }

    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalPages(),
                page.getTotalElements()
        );
    }
}
