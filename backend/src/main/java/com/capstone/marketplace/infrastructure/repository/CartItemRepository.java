package com.capstone.marketplace.infrastructure.repository;

import com.capstone.marketplace.domain.entity.CartItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends MongoRepository<CartItem, String> {

    List<CartItem> findByCartId(String cartId);

    Optional<CartItem> findByCartIdAndProductId(String cartId, String productId);

    void deleteByCartIdAndProductId(String cartId, String productId);

    void deleteByCartId(String cartId);
}
