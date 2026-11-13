package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.category.CategoryResult;
import com.capstone.marketplace.application.dto.category.CreateCategoryCommand;
import com.capstone.marketplace.presentation.dto.category.CategoryCreateRequest;
import com.capstone.marketplace.presentation.dto.category.CategoryResponse;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CategoryWebMapper {

    CreateCategoryCommand toCommand(CategoryCreateRequest request);

    CategoryResponse toResponse(CategoryResult result);

    List<CategoryResponse> toResponse(List<CategoryResult> results);
}

