package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.repository.ReviewRepository;
import com.capstone.marketplace.domain.model.Review;
import com.capstone.marketplace.infrastructure.persistence.document.ReviewDocument;
import com.capstone.marketplace.infrastructure.persistence.mapper.ReviewPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.ReviewMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class ReviewRepositoryImpl implements ReviewRepository {

    private final ReviewMongoRepository repository;
    private final ReviewPersistenceMapper mapper;
    private final MongoTemplate mongoTemplate;

    @Override
    public Optional<Review> findById(String id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public PageResult<Review> findByProductId(String productId, PageQuery pageQuery) {
        Page<ReviewDocument> page = repository.findByProductId(productId, PaginationSupport.toPageRequest(pageQuery));
        return PaginationSupport.toPageResult(page.map(mapper::toDomain));
    }

    @Override
    public Optional<Review> findByProductIdAndUserId(String productId, String userId) {
        return repository.findByProductIdAndUserId(productId, userId).map(mapper::toDomain);
    }

    @Override
    public boolean existsByProductIdAndUserId(String productId, String userId) {
        return repository.existsByProductIdAndUserId(productId, userId);
    }

    @Override
    public Optional<Review> findByProductIdAndUserIdAndOrderId(String productId, String userId, String orderId) {
        return repository.findByProductIdAndUserIdAndOrderId(productId, userId, orderId).map(mapper::toDomain);
    }

    @Override
    public Review save(Review review) {
        return mapper.toDomain(repository.save(mapper.toDocument(review)));
    }

    @Override
    public void incrementRelevance(String reviewId) {
        mongoTemplate.updateFirst(
                Query.query(Criteria.where("_id").is(reviewId)),
                new Update().inc("relevanceCount", 1),
                ReviewDocument.class);
    }

    @Override
    public void decrementRelevance(String reviewId) {
        mongoTemplate.updateFirst(
                Query.query(Criteria.where("_id").is(reviewId).and("relevanceCount").gt(0)),
                new Update().inc("relevanceCount", -1),
                ReviewDocument.class);
    }
}
