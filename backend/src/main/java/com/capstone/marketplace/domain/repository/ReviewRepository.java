package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.model.Review;

import java.util.Optional;

public interface ReviewRepository {

    Optional<Review> findById(String id);

    PageResult<Review> findByProductId(String productId, PageQuery pageQuery);

    Optional<Review> findByProductIdAndUserId(String productId, String userId);

    boolean existsByProductIdAndUserId(String productId, String userId);

    Optional<Review> findByProductIdAndUserIdAndOrderId(String productId, String userId, String orderId);

    Review save(Review review);

    void incrementRelevance(String reviewId);

    void decrementRelevance(String reviewId);
}
