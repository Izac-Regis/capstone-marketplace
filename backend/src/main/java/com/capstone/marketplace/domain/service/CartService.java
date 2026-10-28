package com.capstone.marketplace.domain.service;

import com.capstone.marketplace.infrastructure.web.dto.cart.CartItemQuantityRequest;
import com.capstone.marketplace.infrastructure.web.dto.cart.CartItemRequest;
import com.capstone.marketplace.infrastructure.web.dto.cart.CartResponse;
import org.springframework.stereotype.Service;

/**
 * Serviço de Carrinho – Esqueleto inicial para desenvolvimento das regras de negócio.
 */
@Service
public class CartService {

    public CartResponse getCart(String userId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public CartResponse addItem(String userId, CartItemRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public CartResponse updateItemQuantity(String userId, String productId, CartItemQuantityRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void removeItem(String userId, String productId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }
}
