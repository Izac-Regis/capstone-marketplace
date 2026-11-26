package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.review.CreateReviewCommand;
import com.capstone.marketplace.application.dto.review.ReviewResult;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.domain.model.OrderItem;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.Review;
import com.capstone.marketplace.domain.model.ReviewVote;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.OrderItemRepository;
import com.capstone.marketplace.domain.repository.OrderRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.ReviewRepository;
import com.capstone.marketplace.domain.repository.ReviewVoteRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReviewServiceTest {

    @Mock private ReviewRepository reviewRepository;
    @Mock private ReviewVoteRepository reviewVoteRepository;
    @Mock private ProductRepository productRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private OrderItemRepository orderItemRepository;
    @Mock private UserRepository userRepository;

    private ReviewService service;

    @BeforeEach
    void setUp() {
        service = new ReviewService(
                reviewRepository,
                reviewVoteRepository,
                productRepository,
                orderRepository,
                orderItemRepository,
                userRepository);
    }

    @Test
    @DisplayName("listReviews: retorna página com nome dos autores")
    void listReviews_returnsPagedReviewsWithAuthorNames() {
        Product product = Product.builder().id("prod-1").name("Teclado").build();
        Review review = Review.builder()
                .id("rev-1").productId("prod-1").orderId("order-1").userId("user-1")
                .rating(5).comment("Excelente").relevanceCount(3)
                .createdAt(Instant.parse("2026-01-10T10:00:00Z")).build();
        User user = User.builder().id("user-1").name("Maria").build();

        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(reviewRepository.findByProductId(eq("prod-1"), any(PageQuery.class)))
                .thenReturn(new PageResult<>(List.of(review), 0, 20, 1, 1));
        when(userRepository.findAllByIds(Set.of("user-1"))).thenReturn(List.of(user));

        PageResult<ReviewResult> result = service.listReviews("prod-1", 0, 20, "createdAt,desc", null);

        assertThat(result.content()).hasSize(1);
        ReviewResult item = result.content().get(0);
        assertThat(item.id()).isEqualTo("rev-1");
        assertThat(item.author().name()).isEqualTo("Maria");
        assertThat(item.rate()).isEqualTo(5);
        assertThat(item.relevant()).isEqualTo(3);
        assertThat(item.votedByUser()).isFalse();
    }

    @Test
    @DisplayName("listReviews: informa se o usuário autenticado votou na avaliação")
    void listReviews_marksVotesOfAuthenticatedUser() {
        Review review = Review.builder().id("rev-1").productId("prod-1").userId("user-1").rating(5).build();
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(Product.builder().id("prod-1").build()));
        when(reviewRepository.findByProductId(eq("prod-1"), any(PageQuery.class)))
                .thenReturn(new PageResult<>(List.of(review), 0, 20, 1, 1));
        when(reviewVoteRepository.findVotedReviewIdsByUser("user-2", List.of("rev-1")))
                .thenReturn(Set.of("rev-1"));

        PageResult<ReviewResult> result = service.listReviews("prod-1", 0, 20, "createdAt,desc", "user-2");

        assertThat(result.content().get(0).votedByUser()).isTrue();
    }

    @Test
    @DisplayName("listReviews: aceita ordenação por relevância e nota")
    void listReviews_acceptsAllowedSortFields() {
        Product product = Product.builder().id("prod-1").build();
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(reviewRepository.findByProductId(eq("prod-1"), any(PageQuery.class)))
                .thenReturn(new PageResult<>(List.of(), 0, 20, 0, 0));

        service.listReviews("prod-1", 0, 20, "relevance,desc", null);
        service.listReviews("prod-1", 0, 20, "rate,asc", null);

        ArgumentCaptor<PageQuery> captor = ArgumentCaptor.forClass(PageQuery.class);
        verify(reviewRepository, times(2)).findByProductId(eq("prod-1"), captor.capture());
        assertThat(captor.getAllValues().get(0).sort()).isEqualTo("relevanceCount,desc");
        assertThat(captor.getAllValues().get(1).sort()).isEqualTo("rating,asc");
    }

    @Test
    @DisplayName("listReviews: rejeita campo de ordenação não permitido")
    void listReviews_rejectsInvalidSort() {
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(Product.builder().id("prod-1").build()));

        assertThatThrownBy(() -> service.listReviews("prod-1", 0, 20, "price,asc", null))
                .isInstanceOf(BadRequestException.class)
                .satisfies(ex -> assertThat(((BadRequestException) ex).getCode()).isEqualTo("INVALID_SORT"));

        verify(reviewRepository, never()).findByProductId(eq("prod-1"), any(PageQuery.class));
    }

    @Test
    @DisplayName("createReview: permite avaliação quando usuário possui pedido confirmado do produto")
    void createReview_allowsBuyerWithConfirmedOrder() {
        Product product = Product.builder().id("prod-1").name("Teclado").build();
        Order confirmedOrder = Order.builder()
                .id("order-1").buyerId("user-1").status(Order.OrderStatus.CONFIRMED).build();
        OrderItem item = OrderItem.builder()
                .id("oi-1").orderId("order-1").productId("prod-1").sellerId("seller-1")
                .quantity(1).unitPrice(new BigDecimal("100.00")).subtotal(new BigDecimal("100.00")).build();
        User user = User.builder().id("user-1").name("Maria").build();

        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(orderRepository.findByBuyerIdAndStatus("user-1", Order.OrderStatus.CONFIRMED))
                .thenReturn(List.of(confirmedOrder));
        when(orderItemRepository.findByOrderIdIn(List.of("order-1"))).thenReturn(List.of(item));
        when(reviewRepository.existsByProductIdAndUserId("prod-1", "user-1")).thenReturn(false);
        when(reviewRepository.save(any(Review.class))).thenAnswer(inv -> {
            Review r = inv.getArgument(0);
            r.setId("rev-1");
            return r;
        });
        when(userRepository.findById("user-1")).thenReturn(Optional.of(user));

        ReviewResult result = service.createReview("prod-1", "user-1", new CreateReviewCommand(5, " Muito bom "));

        assertThat(result.id()).isEqualTo("rev-1");
        assertThat(result.rate()).isEqualTo(5);
        assertThat(result.comment()).isEqualTo("Muito bom");
        assertThat(result.author().name()).isEqualTo("Maria");
        assertThat(result.relevant()).isEqualTo(0);
        assertThat(result.votedByUser()).isFalse();

        ArgumentCaptor<Review> captor = ArgumentCaptor.forClass(Review.class);
        verify(reviewRepository).save(captor.capture());
        assertThat(captor.getValue().getOrderId()).isEqualTo("order-1");
    }

    @Test
    @DisplayName("createReview: bloqueia usuário sem pedido confirmado")
    void createReview_rejectsUserWithoutConfirmedOrder() {
        Product product = Product.builder().id("prod-1").name("Teclado").build();
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(orderRepository.findByBuyerIdAndStatus("user-1", Order.OrderStatus.CONFIRMED))
                .thenReturn(List.of());

        assertThatThrownBy(() -> service.createReview("prod-1", "user-1", new CreateReviewCommand(5, "Top")))
                .isInstanceOf(ForbiddenException.class)
                .satisfies(ex -> assertThat(((ForbiddenException) ex).getCode()).isEqualTo("REVIEW_NOT_ALLOWED"));

        verify(reviewRepository, never()).save(any());
    }

    @Test
    @DisplayName("createReview: bloqueia usuário que comprou outros produtos mas não o avaliado")
    void createReview_rejectsUserWhoDidNotBuyThisProduct() {
        Product product = Product.builder().id("prod-1").name("Teclado").build();
        Order confirmedOrder = Order.builder()
                .id("order-1").buyerId("user-1").status(Order.OrderStatus.CONFIRMED).build();
        OrderItem otherItem = OrderItem.builder()
                .id("oi-2").orderId("order-1").productId("prod-other").sellerId("seller-1").build();

        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));
        when(orderRepository.findByBuyerIdAndStatus("user-1", Order.OrderStatus.CONFIRMED))
                .thenReturn(List.of(confirmedOrder));
        when(orderItemRepository.findByOrderIdIn(List.of("order-1"))).thenReturn(List.of(otherItem));

        assertThatThrownBy(() -> service.createReview("prod-1", "user-1", new CreateReviewCommand(4, "Bom")))
                .isInstanceOf(ForbiddenException.class)
                .satisfies(ex -> assertThat(((ForbiddenException) ex).getCode()).isEqualTo("REVIEW_NOT_ALLOWED"));

        verify(reviewRepository, never()).save(any());
    }

    @Test
    @DisplayName("createReview: rejeita avaliação duplicada e nota inválida")
    void createReview_rejectsDuplicateAndInvalidRating() {
        Product product = Product.builder().id("prod-1").name("Teclado").build();
        Order confirmedOrder = Order.builder()
                .id("order-1").buyerId("user-1").status(Order.OrderStatus.CONFIRMED).build();
        OrderItem item = OrderItem.builder()
                .id("oi-1").orderId("order-1").productId("prod-1").sellerId("seller-1").build();

        when(productRepository.findById("prod-1")).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> service.createReview("prod-1", "user-1", new CreateReviewCommand(6, "Inválida")))
                .isInstanceOf(BadRequestException.class);

        when(orderRepository.findByBuyerIdAndStatus("user-1", Order.OrderStatus.CONFIRMED))
                .thenReturn(List.of(confirmedOrder));
        when(orderItemRepository.findByOrderIdIn(List.of("order-1"))).thenReturn(List.of(item));
        when(reviewRepository.existsByProductIdAndUserId("prod-1", "user-1")).thenReturn(true);

        assertThatThrownBy(() -> service.createReview("prod-1", "user-1", new CreateReviewCommand(5, "Repetida")))
                .isInstanceOf(ConflictException.class)
                .satisfies(ex -> assertThat(((ConflictException) ex).getCode()).isEqualTo("REVIEW_ALREADY_EXISTS"));
    }

    @Test
    @DisplayName("addRelevance: registra voto e incrementa o contador de forma atômica")
    void addRelevance_incrementsAtomically() {
        when(reviewRepository.findById("rev-1")).thenReturn(Optional.of(Review.builder().id("rev-1").build()));
        when(reviewVoteRepository.existsByReviewIdAndUserId("rev-1", "user-2")).thenReturn(false);

        service.addRelevance("rev-1", "user-2");

        verify(reviewVoteRepository).save(any(ReviewVote.class));
        verify(reviewRepository).incrementRelevance("rev-1");
    }

    @Test
    @DisplayName("addRelevance: voto repetido não altera o contador")
    void addRelevance_isIdempotentPerUser() {
        when(reviewRepository.findById("rev-1")).thenReturn(Optional.of(Review.builder().id("rev-1").build()));
        when(reviewVoteRepository.existsByReviewIdAndUserId("rev-1", "user-2")).thenReturn(true);

        service.addRelevance("rev-1", "user-2");

        verify(reviewVoteRepository, never()).save(any());
        verify(reviewRepository, never()).incrementRelevance(any());
    }

    @Test
    @DisplayName("removeRelevance: decrementa apenas quando o voto é removido")
    void removeRelevance_decrementsOnlyWhenVoteIsRemoved() {
        when(reviewRepository.findById("rev-1")).thenReturn(Optional.of(Review.builder().id("rev-1").build()));
        when(reviewVoteRepository.deleteByReviewIdAndUserId("rev-1", "user-2")).thenReturn(true);

        service.removeRelevance("rev-1", "user-2");

        verify(reviewRepository).decrementRelevance("rev-1");
    }

    @Test
    @DisplayName("removeRelevance: sem voto registrado não decrementa o contador")
    void removeRelevance_withoutVoteDoesNotDecrement() {
        when(reviewRepository.findById("rev-1")).thenReturn(Optional.of(Review.builder().id("rev-1").build()));
        when(reviewVoteRepository.deleteByReviewIdAndUserId("rev-1", "user-2")).thenReturn(false);

        service.removeRelevance("rev-1", "user-2");

        verify(reviewRepository, never()).decrementRelevance(any());
    }

    @Test
    @DisplayName("addRelevance: lança 404 quando avaliação não existe")
    void addRelevance_throwsNotFoundWhenMissing() {
        when(reviewRepository.findById("rev-404")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.addRelevance("rev-404", "user-1"))
                .isInstanceOf(ResourceNotFoundException.class)
                .satisfies(ex -> assertThat(((ResourceNotFoundException) ex).getCode()).isEqualTo("REVIEW_NOT_FOUND"));
    }
}
