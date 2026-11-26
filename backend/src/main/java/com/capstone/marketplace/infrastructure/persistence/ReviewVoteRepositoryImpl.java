package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.domain.repository.ReviewVoteRepository;
import com.capstone.marketplace.domain.model.ReviewVote;
import com.capstone.marketplace.infrastructure.persistence.mapper.ReviewVotePersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.ReviewVoteMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Repository
@RequiredArgsConstructor
public class ReviewVoteRepositoryImpl implements ReviewVoteRepository {

    private final ReviewVoteMongoRepository repository;
    private final ReviewVotePersistenceMapper mapper;

    @Override
    public Optional<ReviewVote> findByReviewIdAndUserId(String reviewId, String userId) {
        return repository.findByReviewIdAndUserId(reviewId, userId).map(mapper::toDomain);
    }

    @Override
    public boolean existsByReviewIdAndUserId(String reviewId, String userId) {
        return repository.existsByReviewIdAndUserId(reviewId, userId);
    }

    @Override
    public ReviewVote save(ReviewVote reviewVote) {
        return mapper.toDomain(repository.save(mapper.toDocument(reviewVote)));
    }

    @Override
    public boolean deleteByReviewIdAndUserId(String reviewId, String userId) {
        return repository.deleteByReviewIdAndUserId(reviewId, userId) > 0;
    }

    @Override
    public Set<String> findVotedReviewIdsByUser(String userId, List<String> reviewIds) {
        if (reviewIds.isEmpty()) {
            return Set.of();
        }
        return repository.findByUserIdAndReviewIdIn(userId, reviewIds).stream()
                .map(vote -> vote.getReviewId())
                .collect(Collectors.toSet());
    }
}
