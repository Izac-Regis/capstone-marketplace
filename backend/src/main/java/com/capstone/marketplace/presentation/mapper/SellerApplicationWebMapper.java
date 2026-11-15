package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.seller.CreateSellerApplicationCommand;
import com.capstone.marketplace.application.dto.seller.SellerApplicationResult;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.seller.SellerApplicationRequest;
import com.capstone.marketplace.presentation.dto.seller.SellerApplicationResponse;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface SellerApplicationWebMapper {

    CreateSellerApplicationCommand toCommand(SellerApplicationRequest request);

    SellerApplicationResponse toResponse(SellerApplicationResult result);

    default PageResponse<SellerApplicationResponse> toPageResponse(PageResult<SellerApplicationResult> page) {
        return new PageResponse<>(
                page.content().stream().map(this::toResponse).toList(),
                page.currentPage(),
                page.pageSize(),
                page.totalPages(),
                page.totalElements()
        );
    }
}

