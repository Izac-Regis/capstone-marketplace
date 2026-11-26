package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.review.CreateReviewCommand;
import com.capstone.marketplace.application.dto.review.ReviewAuthor;
import com.capstone.marketplace.application.dto.review.ReviewResult;
import com.capstone.marketplace.application.usecase.ReviewUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.review.ReviewAuthorSummary;
import com.capstone.marketplace.presentation.dto.review.ReviewCreateRequest;
import com.capstone.marketplace.presentation.dto.review.ReviewResponse;
import com.capstone.marketplace.presentation.mapper.ReviewWebMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewControllerTest {

    @Mock private ReviewUseCase reviewUseCase;
    @Mock private ReviewWebMapper mapper;

    private ReviewController controller;

    @BeforeEach
    void setUp() {
        controller = new ReviewController(reviewUseCase, mapper);
    }

    @Test
    @DisplayName("GET /v1/products/{id}/reviews: retorna 200 OK com página")
    void listReviews_returnsOk() {
        PageResult<ReviewResult> pageResult = new PageResult<>(List.of(), 0, 20, 0, 0);
        PageResponse<ReviewResponse> pageResponse = new PageResponse<>(List.of(), 0, 20, 0, 0);
        when(reviewUseCase.listReviews("prod-1", 0, 20, "createdAt,desc", null)).thenReturn(pageResult);
        when(mapper.toPageResponse(pageResult)).thenReturn(pageResponse);

        ResponseEntity<PageResponse<ReviewResponse>> actual = controller.listReviews("prod-1", 0, 20, "createdAt,desc", null);

        assertThat(actual.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(actual.getBody()).isSameAs(pageResponse);
        verify(reviewUseCase).listReviews("prod-1", 0, 20, "createdAt,desc", null);
    }

    @Test
    @DisplayName("GET /v1/products/{id}/reviews: encaminha o parâmetro sort")
    void listReviews_forwardsSort() {
        PageResult<ReviewResult> pageResult = new PageResult<>(List.of(), 0, 20, 0, 0);
        PageResponse<ReviewResponse> pageResponse = new PageResponse<>(List.of(), 0, 20, 0, 0);
        when(reviewUseCase.listReviews("prod-1", 0, 20, "relevance,desc", "u-1")).thenReturn(pageResult);
        when(mapper.toPageResponse(pageResult)).thenReturn(pageResponse);

        ResponseEntity<PageResponse<ReviewResponse>> actual =
                controller.listReviews("prod-1", 0, 20, "relevance,desc", principal("u-1"));

        assertThat(actual.getStatusCode()).isEqualTo(HttpStatus.OK);
        verify(reviewUseCase).listReviews("prod-1", 0, 20, "relevance,desc", "u-1");
    }

    @Test
    @DisplayName("POST /v1/products/{id}/reviews: retorna 201 Created")
    void createReview_returnsCreated() {
        ReviewCreateRequest request = new ReviewCreateRequest(5, "Ótimo");
        CreateReviewCommand command = new CreateReviewCommand(5, "Ótimo");
        Instant now = Instant.parse("2026-01-10T10:00:00Z");
        ReviewResult result = new ReviewResult("rev-1", "prod-1", new ReviewAuthor("u-1", "Ana"), 5, "Ótimo", 0, false, now);
        ReviewResponse response = new ReviewResponse("rev-1", "prod-1", new ReviewAuthorSummary("u-1", "Ana"), 5, "Ótimo", 0, false, now);

        when(mapper.toCommand(request)).thenReturn(command);
        when(reviewUseCase.createReview("prod-1", "u-1", command)).thenReturn(result);
        when(mapper.toResponse(result)).thenReturn(response);

        ResponseEntity<ReviewResponse> actual = controller.createReview("prod-1", principal("u-1"), request);

        assertThat(actual.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(actual.getBody()).isSameAs(response);
    }

    @Test
    @DisplayName("PUT e DELETE /v1/reviews/{id}/relevance: retornam 204 No Content")
    void relevanceEndpoints_returnNoContent() {
        ResponseEntity<Void> addResp = controller.addRelevance("rev-1", principal("u-1"));
        assertThat(addResp.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        verify(reviewUseCase).addRelevance("rev-1", "u-1");

        ResponseEntity<Void> removeResp = controller.removeRelevance("rev-1", principal("u-1"));
        assertThat(removeResp.getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
        verify(reviewUseCase).removeRelevance("rev-1", "u-1");
    }

    private UserPrincipal principal(String id) {
        User user = User.builder()
                .id(id)
                .email(id + "@test.com")
                .status(User.UserStatus.ACTIVE)
                .roles(List.of(User.Role.CONSUMER))
                .build();
        return new UserPrincipal(user);
    }
}
