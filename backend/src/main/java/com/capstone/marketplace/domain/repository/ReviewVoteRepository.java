package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.domain.model.ReviewVote;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface ReviewVoteRepository {

    Optional<ReviewVote> findByReviewIdAndUserId(String reviewId, String userId);

    boolean existsByReviewIdAndUserId(String reviewId, String userId);

    ReviewVote save(ReviewVote reviewVote);

    boolean deleteByReviewIdAndUserId(String reviewId, String userId);

    Set<String> findVotedReviewIdsByUser(String userId, List<String> reviewIds);
}
