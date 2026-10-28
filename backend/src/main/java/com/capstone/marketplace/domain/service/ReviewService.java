package com.capstone.marketplace.domain.service;

import com.capstone.marketplace.infrastructure.web.dto.common.PageResponse;
import com.capstone.marketplace.infrastructure.web.dto.review.ReviewCreateRequest;
import com.capstone.marketplace.infrastructure.web.dto.review.ReviewResponse;
import org.springframework.stereotype.Service;

/**
 * Serviço de Avaliações – Esqueleto inicial para desenvolvimento das regras de negócio.
 */
@Service
public class ReviewService {

    public PageResponse<ReviewResponse> listReviews(String productId, int page, int size) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ReviewResponse createReview(String productId, String userId, ReviewCreateRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void addRelevance(String reviewId, String userId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public void removeRelevance(String reviewId, String userId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }
}
