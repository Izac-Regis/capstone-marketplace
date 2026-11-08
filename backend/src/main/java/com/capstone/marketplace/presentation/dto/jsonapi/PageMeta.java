package com.capstone.marketplace.presentation.dto.jsonapi;

public record PageMeta(long totalItems, int totalPages, int currentPage, int pageSize) {
}
