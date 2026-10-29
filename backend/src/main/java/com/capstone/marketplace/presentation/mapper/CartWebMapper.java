package com.capstone.marketplace.presentation.mapper;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartItemResult;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;
import com.capstone.marketplace.presentation.dto.cart.CartItemQuantityRequest;
import com.capstone.marketplace.presentation.dto.cart.CartItemRequest;
import com.capstone.marketplace.presentation.dto.cart.CartItemResponse;
import com.capstone.marketplace.presentation.dto.cart.CartResponse;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CartWebMapper {

    AddCartItemCommand toCommand(CartItemRequest request);

    UpdateCartItemQuantityCommand toCommand(CartItemQuantityRequest request);

    CartResponse toResponse(CartResult result);

    CartItemResponse toResponse(CartItemResult item);
}
