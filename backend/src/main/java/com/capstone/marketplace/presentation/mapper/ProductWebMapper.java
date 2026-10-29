package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.CreateProductCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.SellerSummary;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.product.ProductCreateRequest;
import com.capstone.marketplace.presentation.dto.product.ProductCreateResponse;
import com.capstone.marketplace.presentation.dto.product.ProductDetailResponse;
import com.capstone.marketplace.presentation.dto.product.ProductPatchRequest;
import com.capstone.marketplace.presentation.dto.product.ProductSellerSummary;
import com.capstone.marketplace.presentation.dto.product.ProductUpdateRequest;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ProductWebMapper {

    CreateProductCommand toCommand(ProductCreateRequest request);

    @Mapping(target = "active", source = "isActive")
    UpdateProductCommand toCommand(ProductUpdateRequest request);

    @Mapping(target = "active", source = "isActive")
    PatchProductCommand toCommand(ProductPatchRequest request);

    @Mapping(target = "isActive", source = "active")
    ProductCreateResponse toResponse(ProductResult result);

    @Mapping(target = "isActive", source = "active")
    ProductDetailResponse toResponse(ProductDetailResult result);

    ProductSellerSummary toResponse(SellerSummary summary);

    default ProductSearchQuery toQuery(String search, String sellerId, int page, int size, String sort) {
        return new ProductSearchQuery(search, sellerId, page, size, sort);
    }

    default PageResponse<ProductDetailResponse> toPageResponse(PageResult<ProductDetailResult> page) {
        return new PageResponse<>(
                page.content().stream().map(this::toResponse).toList(),
                page.currentPage(),
                page.pageSize(),
                page.totalPages(),
                page.totalElements()
        );
    }
}
