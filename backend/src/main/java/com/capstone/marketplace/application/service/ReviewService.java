package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.review.CreateReviewCommand;
import com.capstone.marketplace.application.dto.review.ReviewResult;

public class ReviewService {

    public PageResult<ReviewResult> listReviews(String productId, int page, int size) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ReviewResult createReview(String productId, String userId, CreateReviewCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void addRelevance(String reviewId, String userId) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void removeRelevance(String reviewId, String userId) {
        throw new UnsupportedOperationException("A ser implementado");
    }
}
