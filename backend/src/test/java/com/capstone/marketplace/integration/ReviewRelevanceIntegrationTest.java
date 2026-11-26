package com.capstone.marketplace.integration;

import com.capstone.marketplace.domain.repository.ReviewRepository;
import com.capstone.marketplace.infrastructure.persistence.document.ReviewDocument;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.Instant;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Testcontainers(disabledWithoutDocker = true)
class ReviewRelevanceIntegrationTest {

    @Container
    static final MongoDBContainer MONGO = new MongoDBContainer("mongo:7.0");

    @DynamicPropertySource
    static void mongoProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", MONGO::getReplicaSetUrl);
    }

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private MongoTemplate mongoTemplate;

    @BeforeEach
    void setUp() {
        mongoTemplate.getDb().drop();
        ReviewDocument review = ReviewDocument.builder()
                .id("rev-1")
                .productId("prod-1")
                .userId("user-1")
                .orderId("order-1")
                .rating(5)
                .relevanceCount(0)
                .createdAt(Instant.now())
                .build();
        mongoTemplate.save(review);
    }

    @Test
    @DisplayName("incrementos concorrentes de relevância não se perdem")
    void concurrentIncrementsAreNotLost() {
        IntStream.range(0, 20).parallel().forEach(ignored -> reviewRepository.incrementRelevance("rev-1"));

        assertThat(reviewRepository.findById("rev-1").orElseThrow().getRelevanceCount()).isEqualTo(20);
    }

    @Test
    @DisplayName("decremento de relevância nunca deixa o contador negativo")
    void decrementNeverGoesNegative() {
        reviewRepository.decrementRelevance("rev-1");
        reviewRepository.decrementRelevance("rev-1");

        assertThat(reviewRepository.findById("rev-1").orElseThrow().getRelevanceCount()).isZero();
    }
}
