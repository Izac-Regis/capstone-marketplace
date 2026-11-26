package com.capstone.marketplace.infrastructure.persistence.repository;

import com.capstone.marketplace.infrastructure.persistence.document.ReviewVoteDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewVoteMongoRepository extends MongoRepository<ReviewVoteDocument, String> {

    Optional<ReviewVoteDocument> findByReviewIdAndUserId(String reviewId, String userId);

    boolean existsByReviewIdAndUserId(String reviewId, String userId);

    long deleteByReviewIdAndUserId(String reviewId, String userId);

    List<ReviewVoteDocument> findByUserIdAndReviewIdIn(String userId, List<String> reviewIds);
}
