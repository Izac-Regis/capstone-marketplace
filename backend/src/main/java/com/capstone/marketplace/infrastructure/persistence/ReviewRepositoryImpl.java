package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.review.ReviewStats;
import com.capstone.marketplace.domain.repository.ReviewRepository;
import com.capstone.marketplace.domain.model.Review;
import com.capstone.marketplace.infrastructure.persistence.document.ReviewDocument;
import com.capstone.marketplace.infrastructure.persistence.mapper.ReviewPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.ReviewMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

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
    public Map<String, ReviewStats> findStatsByProductIds(Collection<String> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return Map.of();
        }

        Aggregation aggregation = Aggregation.newAggregation(
                Aggregation.match(Criteria.where("productId").in(productIds)),
                Aggregation.group("productId")
                        .avg("rating").as("average")
                        .count().as("count"));

        Map<String, ReviewStats> stats = new HashMap<>();
        for (Document document : mongoTemplate.aggregate(aggregation, ReviewDocument.class, Document.class)
                .getMappedResults()) {
            String productId = productId(document);
            if (productId == null) {
                continue;
            }
            stats.put(productId, new ReviewStats(
                    toDouble(document.get("average")),
                    toInteger(document.get("count"))));
        }
        return stats;
    }

    @Override
    public Set<String> findProductIdsWithMinRating(int minRating) {
        Aggregation aggregation = Aggregation.newAggregation(
                Aggregation.group("productId").avg("rating").as("average"),
                Aggregation.match(Criteria.where("average").gte(minRating)));

        Set<String> productIds = new LinkedHashSet<>();
        for (Document document : mongoTemplate.aggregate(aggregation, ReviewDocument.class, Document.class)
                .getMappedResults()) {
            String productId = productId(document);
            if (productId != null) {
                productIds.add(productId);
            }
        }
        return productIds;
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

    private static String productId(Document document) {
        Object id = document.get("_id");
        return id == null ? null : id.toString();
    }

    private static Double toDouble(Object value) {
        return value instanceof Number number ? number.doubleValue() : 0D;
    }

    private static Integer toInteger(Object value) {
        return value instanceof Number number ? number.intValue() : 0;
    }
}
