package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.review.CreateReviewCommand;
import com.capstone.marketplace.application.dto.review.ReviewAuthor;
import com.capstone.marketplace.application.dto.review.ReviewResult;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.domain.model.OrderItem;
import com.capstone.marketplace.domain.model.Review;
import com.capstone.marketplace.domain.model.ReviewVote;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.OrderItemRepository;
import com.capstone.marketplace.domain.repository.OrderRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.ReviewRepository;
import com.capstone.marketplace.domain.repository.ReviewVoteRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

public class ReviewService {

    private static final int DEFAULT_PAGE_SIZE = 20;
    private static final int MAX_PAGE_SIZE = 100;
    private static final Map<String, String> SORT_FIELDS = Map.of(
            "createdAt", "createdAt",
            "relevance", "relevanceCount",
            "rate", "rating");

    private final ReviewRepository reviewRepository;
    private final ReviewVoteRepository reviewVoteRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            ReviewVoteRepository reviewVoteRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.reviewVoteRepository = reviewVoteRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.userRepository = userRepository;
    }

    public PageResult<ReviewResult> listReviews(String productId, int page, int size, String sort, String userId) {
        if (productRepository.findById(productId).isEmpty()) {
            throw new ResourceNotFoundException("PRODUCT_NOT_FOUND", "Produto não encontrado.");
        }

        int normalizedPage = Math.max(0, page);
        int normalizedSize = size <= 0 ? DEFAULT_PAGE_SIZE : Math.min(size, MAX_PAGE_SIZE);

        PageResult<Review> reviewsPage = reviewRepository.findByProductId(
                productId, new PageQuery(normalizedPage, normalizedSize, resolveSort(sort)));

        Set<String> userIds = reviewsPage.content().stream()
                .map(Review::getUserId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<String, String> authorNames = userIds.isEmpty()
                ? Map.of()
                : userRepository.findAllByIds(userIds).stream()
                        .collect(Collectors.toMap(
                                User::getId,
                                user -> user.getName() != null ? user.getName() : "Usuário",
                                (a, b) -> a));

        Set<String> votedReviewIds = userId == null
                ? Set.of()
                : reviewVoteRepository.findVotedReviewIdsByUser(userId, reviewsPage.content().stream()
                        .map(Review::getId)
                        .filter(Objects::nonNull)
                        .toList());

        List<ReviewResult> content = reviewsPage.content().stream()
                .map(review -> toResult(
                        review,
                        authorNames.getOrDefault(review.getUserId(), "Usuário"),
                        votedReviewIds.contains(review.getId())))
                .toList();

        return new PageResult<>(
                content,
                reviewsPage.currentPage(),
                reviewsPage.pageSize(),
                reviewsPage.totalPages(),
                reviewsPage.totalElements());
    }

    private String resolveSort(String sort) {
        if (sort == null || sort.isBlank()) {
            return "createdAt,desc";
        }

        String[] parts = sort.split(",", 2);
        String field = SORT_FIELDS.get(parts[0].trim());
        String direction = parts.length > 1 ? parts[1].trim().toLowerCase() : "desc";
        if (field == null || (!"asc".equals(direction) && !"desc".equals(direction))) {
            throw new BadRequestException("INVALID_SORT", "Ordenação de avaliações inválida.");
        }
        return field + "," + direction;
    }

    public ReviewResult createReview(String productId, String userId, CreateReviewCommand command) {
        if (productRepository.findById(productId).isEmpty()) {
            throw new ResourceNotFoundException("PRODUCT_NOT_FOUND", "Produto não encontrado.");
        }
        if (command == null || command.rating() == null || command.rating() < 1 || command.rating() > 5) {
            throw new BadRequestException("INVALID_RATING", "A nota deve estar entre 1 e 5.");
        }

        List<Order> confirmedOrders = orderRepository.findByBuyerIdAndStatus(userId, Order.OrderStatus.CONFIRMED);
        if (confirmedOrders.isEmpty()) {
            throw new ForbiddenException(
                    "REVIEW_NOT_ALLOWED",
                    "Somente usuários com pedido confirmado para este produto podem avaliá-lo.");
        }

        List<String> confirmedOrderIds = confirmedOrders.stream()
                .map(Order::getId)
                .toList();

        OrderItem purchasedItem = orderItemRepository.findByOrderIdIn(confirmedOrderIds).stream()
                .filter(item -> productId.equals(item.getProductId()))
                .findFirst()
                .orElseThrow(() -> new ForbiddenException(
                        "REVIEW_NOT_ALLOWED",
                        "Somente usuários com pedido confirmado para este produto podem avaliá-lo."));

        if (reviewRepository.existsByProductIdAndUserId(productId, userId)) {
            throw new ConflictException("REVIEW_ALREADY_EXISTS", "Você já avaliou este produto.");
        }

        String normalizedComment = command.comment() != null && !command.comment().isBlank()
                ? command.comment().trim()
                : null;

        Review review = Review.builder()
                .productId(productId)
                .orderId(purchasedItem.getOrderId())
                .userId(userId)
                .rating(command.rating())
                .comment(normalizedComment)
                .relevanceCount(0)
                .createdAt(Instant.now())
                .build();

        Review saved = reviewRepository.save(review);
        String authorName = userRepository.findById(userId)
                .map(User::getName)
                .filter(name -> !name.isBlank())
                .orElse("Usuário");

        return toResult(saved, authorName, false);
    }

    @Transactional
    public void addRelevance(String reviewId, String userId) {
        if (reviewRepository.findById(reviewId).isEmpty()) {
            throw new ResourceNotFoundException("REVIEW_NOT_FOUND", "Avaliação não encontrada.");
        }

        if (reviewVoteRepository.existsByReviewIdAndUserId(reviewId, userId)) {
            return;
        }

        reviewVoteRepository.save(ReviewVote.builder()
                .reviewId(reviewId)
                .userId(userId)
                .createdAt(Instant.now())
                .build());
        reviewRepository.incrementRelevance(reviewId);
    }

    @Transactional
    public void removeRelevance(String reviewId, String userId) {
        if (reviewRepository.findById(reviewId).isEmpty()) {
            throw new ResourceNotFoundException("REVIEW_NOT_FOUND", "Avaliação não encontrada.");
        }

        if (reviewVoteRepository.deleteByReviewIdAndUserId(reviewId, userId)) {
            reviewRepository.decrementRelevance(reviewId);
        }
    }

    private ReviewResult toResult(Review review, String authorName, boolean votedByUser) {
        return new ReviewResult(
                review.getId(),
                review.getProductId(),
                new ReviewAuthor(review.getUserId(), authorName),
                review.getRating(),
                review.getComment(),
                review.getRelevanceCount() == null ? 0 : review.getRelevanceCount(),
                votedByUser,
                review.getCreatedAt());
    }
}
