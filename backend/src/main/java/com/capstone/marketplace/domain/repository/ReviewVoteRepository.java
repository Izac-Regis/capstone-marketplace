package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.domain.model.ReviewVote;

import java.util.Optional;

public interface ReviewVoteRepository {

    Optional<ReviewVote> findByReviewIdAndUserId(String reviewId, String userId);

    boolean existsByReviewIdAndUserId(String reviewId, String userId);

    ReviewVote save(ReviewVote reviewVote);

    void deleteByReviewIdAndUserId(String reviewId, String userId);
}
