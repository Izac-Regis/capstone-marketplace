package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.infrastructure.persistence.document.ReviewDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReviewMongoRepository extends MongoRepository<ReviewDocument, String> {

    Page<ReviewDocument> findByProductId(String productId, Pageable pageable);

    Optional<ReviewDocument> findByProductIdAndUserId(String productId, String userId);

    boolean existsByProductIdAndUserId(String productId, String userId);

    Optional<ReviewDocument> findByProductIdAndUserIdAndOrderId(String productId, String userId, String orderId);
}
