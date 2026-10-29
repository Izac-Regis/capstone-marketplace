package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;
import com.capstone.marketplace.application.service.CartService;

public class CartUseCase {

    private final CartService cartService;

    public CartUseCase(CartService cartService) {
        this.cartService = cartService;
    }

    public CartResult getCart(String userId) {
        return cartService.getCart(userId);
    }

    public CartResult addItem(String userId, AddCartItemCommand command) {
        return cartService.addItem(userId, command);
    }

    public CartResult updateItemQuantity(String userId, String productId, UpdateCartItemQuantityCommand command) {
        return cartService.updateItemQuantity(userId, productId, command);
    }

    public void removeItem(String userId, String productId) {
        cartService.removeItem(userId, productId);
    }
}
