package com.capstone.marketplace.infrastructure.repository;

import com.capstone.marketplace.domain.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReviewRepository extends MongoRepository<Review, String> {

    Page<Review> findByProductId(String productId, Pageable pageable);

    Optional<Review> findByProductIdAndUserId(String productId, String userId);

    boolean existsByProductIdAndUserId(String productId, String userId);

    Optional<Review> findByProductIdAndUserIdAndOrderId(String productId, String userId, String orderId);
}
