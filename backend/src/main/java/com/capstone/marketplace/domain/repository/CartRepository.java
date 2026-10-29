package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.domain.model.Cart;

import java.util.Optional;

public interface CartRepository {

    Optional<Cart> findById(String id);

    Optional<Cart> findByUserIdAndStatus(String userId, Cart.CartStatus status);

    Cart save(Cart cart);
}
