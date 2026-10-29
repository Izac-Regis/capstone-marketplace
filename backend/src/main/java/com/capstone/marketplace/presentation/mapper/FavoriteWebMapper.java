package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.favorite.FavoriteItemResult;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.favorite.FavoriteItemResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface FavoriteWebMapper {

    @Mapping(target = "isActive", source = "active")
    FavoriteItemResponse toResponse(FavoriteItemResult result);

    default PageResponse<FavoriteItemResponse> toPageResponse(PageResult<FavoriteItemResult> page) {
        return new PageResponse<>(
                page.content().stream().map(this::toResponse).toList(),
                page.currentPage(),
                page.pageSize(),
                page.totalPages(),
                page.totalElements()
        );
    }
}
