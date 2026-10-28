package com.capstone.marketplace.infrastructure.repository;

import com.capstone.marketplace.domain.entity.ReviewVote;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReviewVoteRepository extends MongoRepository<ReviewVote, String> {

    Optional<ReviewVote> findByReviewIdAndUserId(String reviewId, String userId);

    boolean existsByReviewIdAndUserId(String reviewId, String userId);

    void deleteByReviewIdAndUserId(String reviewId, String userId);
}
