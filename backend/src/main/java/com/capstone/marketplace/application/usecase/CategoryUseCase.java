package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.category.CategoryResult;
import com.capstone.marketplace.application.dto.category.CreateCategoryCommand;
import com.capstone.marketplace.application.service.CategoryService;

import java.util.List;

public class CategoryUseCase {

    private final CategoryService categoryService;

    public CategoryUseCase(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    public List<CategoryResult> listCategories() {
        return categoryService.listCategories();
    }

    public CategoryResult createCategory(String adminId, CreateCategoryCommand command) {
        return categoryService.createCategory(adminId, command);
    }
}

