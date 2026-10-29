package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;

public class CartService {

    public CartResult getCart(String userId) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public CartResult addItem(String userId, AddCartItemCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public CartResult updateItemQuantity(String userId, String productId, UpdateCartItemQuantityCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void removeItem(String userId, String productId) {
        throw new UnsupportedOperationException("A ser implementado");
    }
}
