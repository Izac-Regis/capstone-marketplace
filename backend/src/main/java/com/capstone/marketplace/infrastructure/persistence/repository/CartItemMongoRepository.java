package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.infrastructure.persistence.document.CartItemDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemMongoRepository extends MongoRepository<CartItemDocument, String> {

    List<CartItemDocument> findByCartId(String cartId);

    Optional<CartItemDocument> findByCartIdAndProductId(String cartId, String productId);

    void deleteByCartIdAndProductId(String cartId, String productId);

    void deleteByCartId(String cartId);
}
