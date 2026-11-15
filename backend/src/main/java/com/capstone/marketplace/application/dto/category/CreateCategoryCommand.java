package com.capstone.marketplace.application.dto.category;

public record CreateCategoryCommand(
        String name,
        String description
) {
}

