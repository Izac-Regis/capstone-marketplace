package com.capstone.marketplace.infrastructure.repository;

import com.capstone.marketplace.domain.entity.Cart;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CartRepository extends MongoRepository<Cart, String> {

    Optional<Cart> findByUserIdAndStatus(String userId, Cart.CartStatus status);
}
