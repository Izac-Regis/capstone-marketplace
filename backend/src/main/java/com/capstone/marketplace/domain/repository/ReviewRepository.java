package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.review.ReviewStats;
import com.capstone.marketplace.domain.model.Review;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

public interface ReviewRepository {

    Optional<Review> findById(String id);

    PageResult<Review> findByProductId(String productId, PageQuery pageQuery);

    Optional<Review> findByProductIdAndUserId(String productId, String userId);

    boolean existsByProductIdAndUserId(String productId, String userId);

    Map<String, ReviewStats> findStatsByProductIds(Collection<String> productIds);

    Set<String> findProductIdsWithMinRating(int minRating);

    Optional<Review> findByProductIdAndUserIdAndOrderId(String productId, String userId, String orderId);

    Review save(Review review);

    void incrementRelevance(String reviewId);

    void decrementRelevance(String reviewId);
}
