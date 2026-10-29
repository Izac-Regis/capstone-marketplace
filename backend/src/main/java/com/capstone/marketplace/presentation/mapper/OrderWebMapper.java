package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderItemResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderResult;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutItemResult;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.order.SellerOrderItemResult;
import com.capstone.marketplace.application.dto.order.SellerOrderResult;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.order.BuyerOrderItemResponse;
import com.capstone.marketplace.presentation.dto.order.BuyerOrderResponse;
import com.capstone.marketplace.presentation.dto.order.CheckoutOrderItemResponse;
import com.capstone.marketplace.presentation.dto.order.CheckoutRequest;
import com.capstone.marketplace.presentation.dto.order.CheckoutResponse;
import com.capstone.marketplace.presentation.dto.order.SellerOrderItemResponse;
import com.capstone.marketplace.presentation.dto.order.SellerOrderResponse;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface OrderWebMapper {

    CheckoutCommand toCommand(CheckoutRequest request);

    CheckoutResponse toResponse(CheckoutResult result);

    CheckoutOrderItemResponse toResponse(CheckoutItemResult item);

    BuyerOrderResponse toResponse(BuyerOrderResult result);

    BuyerOrderItemResponse toResponse(BuyerOrderItemResult item);

    SellerOrderResponse toResponse(SellerOrderResult result);

    SellerOrderItemResponse toResponse(SellerOrderItemResult item);

    default PageResponse<BuyerOrderResponse> toBuyerPageResponse(PageResult<BuyerOrderResult> page) {
        return new PageResponse<>(
                page.content().stream().map(this::toResponse).toList(),
                page.currentPage(),
                page.pageSize(),
                page.totalPages(),
                page.totalElements()
        );
    }

    default PageResponse<SellerOrderResponse> toSellerPageResponse(PageResult<SellerOrderResult> page) {
        return new PageResponse<>(
                page.content().stream().map(this::toResponse).toList(),
                page.currentPage(),
                page.pageSize(),
                page.totalPages(),
                page.totalElements()
        );
    }
}
