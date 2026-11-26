package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.review.CreateReviewCommand;
import com.capstone.marketplace.application.dto.review.ReviewResult;
import com.capstone.marketplace.application.service.ReviewService;

public class ReviewUseCase {

    private final ReviewService reviewService;

    public ReviewUseCase(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    public PageResult<ReviewResult> listReviews(String productId, int page, int size, String sort, String userId) {
        return reviewService.listReviews(productId, page, size, sort, userId);
    }

    public ReviewResult createReview(String productId, String userId, CreateReviewCommand command) {
        return reviewService.createReview(productId, userId, command);
    }

    public void addRelevance(String reviewId, String userId) {
        reviewService.addRelevance(reviewId, userId);
    }

    public void removeRelevance(String reviewId, String userId) {
        reviewService.removeRelevance(reviewId, userId);
    }
}
