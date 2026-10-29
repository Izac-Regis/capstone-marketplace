package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.infrastructure.persistence.document.CartDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CartMongoRepository extends MongoRepository<CartDocument, String> {

    Optional<CartDocument> findByUserIdAndStatus(String userId, Cart.CartStatus status);
}
