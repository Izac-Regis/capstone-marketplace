package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.domain.model.CartItem;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository {

    List<CartItem> findByCartId(String cartId);

    Optional<CartItem> findByCartIdAndProductId(String cartId, String productId);

    CartItem save(CartItem cartItem);

    void deleteByCartIdAndProductId(String cartId, String productId);

    void deleteByCartId(String cartId);
}
