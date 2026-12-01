package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.SortCriteria;
import com.capstone.marketplace.application.dto.product.SortField;
import com.capstone.marketplace.application.dto.review.ReviewStats;
import com.capstone.marketplace.domain.model.Cart;
import com.capstone.marketplace.domain.model.CartItem;
import com.capstone.marketplace.domain.model.Category;
import com.capstone.marketplace.domain.model.Favorite;
import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.domain.model.OrderItem;
import com.capstone.marketplace.domain.model.Payment;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.Review;
import com.capstone.marketplace.domain.model.ReviewVote;
import com.capstone.marketplace.domain.model.SellerApplication;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.persistence.document.CartDocument;
import com.capstone.marketplace.infrastructure.persistence.document.CartItemDocument;
import com.capstone.marketplace.infrastructure.persistence.document.CategoryDocument;
import com.capstone.marketplace.infrastructure.persistence.document.FavoriteDocument;
import com.capstone.marketplace.infrastructure.persistence.document.OrderDocument;
import com.capstone.marketplace.infrastructure.persistence.document.OrderItemDocument;
import com.capstone.marketplace.infrastructure.persistence.document.PaymentDocument;
import com.capstone.marketplace.infrastructure.persistence.document.ProductDocument;
import com.capstone.marketplace.infrastructure.persistence.document.ReviewDocument;
import com.capstone.marketplace.infrastructure.persistence.document.ReviewVoteDocument;
import com.capstone.marketplace.infrastructure.persistence.document.SellerApplicationDocument;
import com.capstone.marketplace.infrastructure.persistence.document.UserDocument;
import com.capstone.marketplace.infrastructure.persistence.mapper.CartItemPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.CartPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.CategoryPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.FavoritePersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.OrderItemPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.OrderPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.PaymentPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.ProductPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.ReviewPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.ReviewVotePersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.SellerApplicationPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.mapper.UserPersistenceMapperImpl;
import com.capstone.marketplace.infrastructure.persistence.repository.CartItemMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.CartMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.CategoryMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.FavoriteMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.OrderItemMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.OrderMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.PaymentMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.ProductMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.ReviewMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.ReviewVoteMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.SellerApplicationMongoRepository;
import com.capstone.marketplace.infrastructure.persistence.repository.UserMongoRepository;
import com.mongodb.client.result.UpdateResult;
import org.bson.Document;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PersistenceRepositoriesTest {

    @Test
    void paginationSupport_handlesAllSortVariants() {
        PageRequest noSort = PaginationSupport.toPageRequest(new PageQuery(0, 10, null));
        assertEquals(Sort.unsorted(), noSort.getSort());

        PageRequest blankSort = PaginationSupport.toPageRequest(new PageQuery(1, 5, "  "));
        assertEquals(Sort.unsorted(), blankSort.getSort());

        PageRequest ascSort = PaginationSupport.toPageRequest(new PageQuery(0, 10, "name"));
        assertEquals(Sort.Direction.ASC, ascSort.getSort().getOrderFor("name").getDirection());

        PageRequest ascExplicit = PaginationSupport.toPageRequest(new PageQuery(0, 10, "name,asc"));
        assertEquals(Sort.Direction.ASC, ascExplicit.getSort().getOrderFor("name").getDirection());

        PageRequest descSort = PaginationSupport.toPageRequest(new PageQuery(0, 10, "createdAt,desc"));
        assertEquals(Sort.Direction.DESC, descSort.getSort().getOrderFor("createdAt").getDirection());
    }

    @Test
    void cartItemRepositoryImpl_delegatesAllMethods() {
        CartItemMongoRepository mongo = mock(CartItemMongoRepository.class);
        CartItemRepositoryImpl repo = new CartItemRepositoryImpl(mongo, new CartItemPersistenceMapperImpl());
        CartItemDocument doc = CartItemDocument.builder().id("ci1").cartId("c1").productId("p1").build();

        when(mongo.findByCartId("c1")).thenReturn(List.of(doc));
        when(mongo.findByCartIdAndProductId("c1", "p1")).thenReturn(Optional.of(doc));
        when(mongo.save(any())).thenReturn(doc);

        assertEquals(1, repo.findByCartId("c1").size());
        assertTrue(repo.findByCartIdAndProductId("c1", "p1").isPresent());
        assertEquals("ci1", repo.save(CartItem.builder().id("ci1").build()).getId());
        repo.deleteByCartIdAndProductId("c1", "p1");
        repo.deleteByCartId("c1");
        verify(mongo).deleteByCartIdAndProductId("c1", "p1");
        verify(mongo).deleteByCartId("c1");
    }

    @Test
    void cartRepositoryImpl_delegatesAllMethods() {
        CartMongoRepository mongo = mock(CartMongoRepository.class);
        CartRepositoryImpl repo = new CartRepositoryImpl(mongo, new CartPersistenceMapperImpl());
        CartDocument doc = CartDocument.builder().id("c1").userId("u1").build();

        when(mongo.findById("c1")).thenReturn(Optional.of(doc));
        when(mongo.findByUserIdAndStatus("u1", Cart.CartStatus.ACTIVE)).thenReturn(Optional.of(doc));
        when(mongo.save(any())).thenReturn(doc);

        assertTrue(repo.findById("c1").isPresent());
        assertTrue(repo.findByUserIdAndStatus("u1", Cart.CartStatus.ACTIVE).isPresent());
        assertEquals("c1", repo.save(Cart.builder().id("c1").build()).getId());
    }

    @Test
    void categoryRepositoryImpl_delegatesAllMethods() {
        CategoryMongoRepository mongo = mock(CategoryMongoRepository.class);
        CategoryRepositoryImpl repo = new CategoryRepositoryImpl(mongo, new CategoryPersistenceMapperImpl());
        CategoryDocument doc = CategoryDocument.builder().id("cat1").slug("books").build();

        when(mongo.findAll()).thenReturn(List.of(doc));
        when(mongo.existsBySlug("books")).thenReturn(true);
        when(mongo.save(any())).thenReturn(doc);

        assertEquals(1, repo.findAll().size());
        assertTrue(repo.existsBySlug("books"));
        assertEquals("cat1", repo.save(Category.builder().id("cat1").build()).getId());
    }

    @Test
    void favoriteRepositoryImpl_delegatesAllMethods() {
        FavoriteMongoRepository mongo = mock(FavoriteMongoRepository.class);
        FavoriteRepositoryImpl repo = new FavoriteRepositoryImpl(mongo, new FavoritePersistenceMapperImpl());
        FavoriteDocument doc = FavoriteDocument.builder().id("f1").userId("u1").productId("p1").build();

        when(mongo.findByUserId(eq("u1"), any())).thenReturn(new PageImpl<>(List.of(doc)));
        when(mongo.findByUserIdAndProductId("u1", "p1")).thenReturn(Optional.of(doc));
        when(mongo.existsByUserIdAndProductId("u1", "p1")).thenReturn(true);
        when(mongo.save(any())).thenReturn(doc);

        assertEquals(1, repo.findByUserId("u1", new PageQuery(0, 10, null)).content().size());
        assertTrue(repo.findByUserIdAndProductId("u1", "p1").isPresent());
        assertTrue(repo.existsByUserIdAndProductId("u1", "p1"));
        assertEquals("f1", repo.save(Favorite.builder().id("f1").build()).getId());
        repo.deleteByUserIdAndProductId("u1", "p1");
        verify(mongo).deleteByUserIdAndProductId("u1", "p1");
    }

    @Test
    void paymentRepositoryImpl_delegatesAllMethods() {
        PaymentMongoRepository mongo = mock(PaymentMongoRepository.class);
        PaymentRepositoryImpl repo = new PaymentRepositoryImpl(mongo, new PaymentPersistenceMapperImpl());
        PaymentDocument doc = PaymentDocument.builder().id("pay1").orderId("o1").build();

        when(mongo.findByOrderId("o1")).thenReturn(Optional.of(doc));
        when(mongo.save(any())).thenReturn(doc);

        assertTrue(repo.findByOrderId("o1").isPresent());
        assertEquals("pay1", repo.save(Payment.builder().id("pay1").build()).getId());
    }

    @Test
    void orderItemRepositoryImpl_delegatesAllMethods() {
        OrderItemMongoRepository mongo = mock(OrderItemMongoRepository.class);
        OrderItemRepositoryImpl repo = new OrderItemRepositoryImpl(mongo, new OrderItemPersistenceMapperImpl());
        OrderItemDocument doc = OrderItemDocument.builder().id("oi1").orderId("o1").build();

        when(mongo.findByOrderId("o1")).thenReturn(List.of(doc));
        when(mongo.findBySellerId("s1")).thenReturn(List.of(doc));
        when(mongo.findByOrderIdAndSellerId("o1", "s1")).thenReturn(List.of(doc));
        when(mongo.findByProductId("p1")).thenReturn(List.of(doc));
        when(mongo.findByOrderIdIn(List.of("o1"))).thenReturn(List.of(doc));
        when(mongo.saveAll(any())).thenReturn(List.of(doc));

        assertEquals(1, repo.findByOrderId("o1").size());
        assertEquals(1, repo.findBySellerId("s1").size());
        assertEquals(1, repo.findByOrderIdAndSellerId("o1", "s1").size());
        assertEquals(1, repo.findByProductId("p1").size());
        assertEquals(1, repo.findByOrderIdIn(List.of("o1")).size());
        assertEquals(1, repo.saveAll(List.of(OrderItem.builder().id("oi1").build())).size());
    }

    @Test
    void orderRepositoryImpl_delegatesAllMethods() {
        OrderMongoRepository mongo = mock(OrderMongoRepository.class);
        OrderRepositoryImpl repo = new OrderRepositoryImpl(mongo, new OrderPersistenceMapperImpl());
        OrderDocument doc = OrderDocument.builder().id("o1").buyerId("b1").build();

        when(mongo.findById("o1")).thenReturn(Optional.of(doc));
        when(mongo.findByIdAndBuyerId("o1", "b1")).thenReturn(Optional.of(doc));
        when(mongo.findByBuyerId(eq("b1"), any())).thenReturn(new PageImpl<>(List.of(doc)));
        when(mongo.findByIdIn(eq(List.of("o1")), any())).thenReturn(new PageImpl<>(List.of(doc)));
        when(mongo.findByBuyerIdAndStatus("b1", Order.OrderStatus.CONFIRMED)).thenReturn(List.of(doc));
        when(mongo.save(any())).thenReturn(doc);

        assertTrue(repo.findById("o1").isPresent());
        assertTrue(repo.findByIdAndBuyerId("o1", "b1").isPresent());
        assertEquals(1, repo.findByBuyerId("b1", new PageQuery(0, 10, null)).content().size());
        assertEquals(0, repo.findByIdIn(null, new PageQuery(0, 10, null)).totalElements());
        assertEquals(0, repo.findByIdIn(List.of(), new PageQuery(0, 10, null)).totalElements());
        assertEquals(1, repo.findByIdIn(List.of("o1"), new PageQuery(0, 10, null)).content().size());
        assertEquals(1, repo.findByBuyerIdAndStatus("b1", Order.OrderStatus.CONFIRMED).size());
        assertEquals("o1", repo.save(Order.builder().id("o1").build()).getId());
    }

    @Test
    void productRepositoryImpl_coversAllQueriesAndBranches() {
        ProductMongoRepository mongo = mock(ProductMongoRepository.class);
        MongoTemplate mongoTemplate = mock(MongoTemplate.class);
        ProductRepositoryImpl repo = new ProductRepositoryImpl(mongo, new ProductPersistenceMapperImpl(), mongoTemplate);
        ProductDocument doc = ProductDocument.builder().id("p1").name("Phone").build();

        when(mongo.findById("p1")).thenReturn(Optional.of(doc));
        when(mongo.findByIdAndStatus("p1", Product.ProductStatus.ACTIVE)).thenReturn(Optional.of(doc));
        when(mongo.findBySellerId(eq("s1"), any())).thenReturn(new PageImpl<>(List.of(doc)));
        when(mongo.save(any())).thenReturn(doc);

        assertTrue(repo.findById("p1").isPresent());
        assertTrue(repo.findByIdAndStatus("p1", Product.ProductStatus.ACTIVE).isPresent());
        assertEquals(1, repo.findBySellerId("s1", new PageQuery(0, 10, null)).content().size());
        assertEquals("p1", repo.save(Product.builder().id("p1").build()).getId());

        // Empty productIds short-circuit
        PageResult<Product> emptyIds = repo.findByFilter(
                new ProductFilter(null, null, null, null, null, null), Set.of(), List.of(), 0, 10);
        assertEquals(0, emptyIds.totalElements());

        // Full filter + sort + productIds
        when(mongoTemplate.count(any(Query.class), eq(ProductDocument.class))).thenReturn(1L);
        when(mongoTemplate.find(any(Query.class), eq(ProductDocument.class))).thenReturn(List.of(doc));
        ProductFilter fullFilter = new ProductFilter("Phone", "Tech", "s1", BigDecimal.ONE, BigDecimal.TEN, 4);
        PageResult<Product> res = repo.findByFilter(
                fullFilter, Set.of("p1"), List.of(new SortCriteria(SortField.PRICE, false)), 0, 10);
        assertEquals(1, res.content().size());

        // Blank filter + null sort + 0 total
        when(mongoTemplate.count(any(Query.class), eq(ProductDocument.class))).thenReturn(0L);
        when(mongoTemplate.find(any(Query.class), eq(ProductDocument.class))).thenReturn(List.of());
        ProductFilter blankFilter = new ProductFilter(" ", " ", " ", null, BigDecimal.TEN, null);
        PageResult<Product> zeroRes = repo.findByFilter(blankFilter, null, 0, 10);
        assertEquals(1, zeroRes.totalPages());

        ProductFilter minOnlyFilter = new ProductFilter(null, null, null, BigDecimal.ONE, null, null);
        repo.findByFilter(minOnlyFilter, null, List.of(), 0, 10);

        UpdateResult updated = mock(UpdateResult.class);
        when(updated.getModifiedCount()).thenReturn(1L, 0L);
        when(mongoTemplate.updateFirst(any(Query.class), any(Update.class), eq(ProductDocument.class)))
                .thenReturn(updated);
        assertTrue(repo.decrementStockIfAvailable("p1", 2, Instant.now()));
        assertFalse(repo.decrementStockIfAvailable("p1", 2, Instant.now()));
    }

    @Test
    void reviewRepositoryImpl_coversAllMethodsAndAggregations() {
        ReviewMongoRepository mongo = mock(ReviewMongoRepository.class);
        MongoTemplate mongoTemplate = mock(MongoTemplate.class);
        ReviewRepositoryImpl repo = new ReviewRepositoryImpl(mongo, new ReviewPersistenceMapperImpl(), mongoTemplate);
        ReviewDocument doc = ReviewDocument.builder().id("r1").productId("p1").build();

        when(mongo.findById("r1")).thenReturn(Optional.of(doc));
        when(mongo.findByProductId(eq("p1"), any())).thenReturn(new PageImpl<>(List.of(doc)));
        when(mongo.findByProductIdAndUserId("p1", "u1")).thenReturn(Optional.of(doc));
        when(mongo.existsByProductIdAndUserId("p1", "u1")).thenReturn(true);
        when(mongo.findByProductIdAndUserIdAndOrderId("p1", "u1", "o1")).thenReturn(Optional.of(doc));
        when(mongo.save(any())).thenReturn(doc);

        assertTrue(repo.findById("r1").isPresent());
        assertEquals(1, repo.findByProductId("p1", new PageQuery(0, 10, null)).content().size());
        assertTrue(repo.findByProductIdAndUserId("p1", "u1").isPresent());
        assertTrue(repo.existsByProductIdAndUserId("p1", "u1"));
        assertTrue(repo.findByProductIdAndUserIdAndOrderId("p1", "u1", "o1").isPresent());
        assertEquals("r1", repo.save(Review.builder().id("r1").build()).getId());

        assertTrue(repo.findStatsByProductIds(null).isEmpty());
        assertTrue(repo.findStatsByProductIds(List.of()).isEmpty());

        Document validAgg = new Document("_id", "p1").append("average", 4.5).append("count", 2);
        Document nullIdAgg = new Document("_id", null).append("average", "bad").append("count", "bad");
        Document nonNumAgg = new Document("_id", "p2").append("average", "bad").append("count", "bad");
        @SuppressWarnings("unchecked")
        AggregationResults<Document> statsResults = mock(AggregationResults.class);
        when(statsResults.getMappedResults()).thenReturn(List.of(validAgg, nullIdAgg, nonNumAgg));
        when(mongoTemplate.aggregate(any(Aggregation.class), eq(ReviewDocument.class), eq(Document.class)))
                .thenReturn(statsResults);

        Map<String, ReviewStats> stats = repo.findStatsByProductIds(List.of("p1", "p2"));
        assertEquals(4.5, stats.get("p1").average());
        assertEquals(0D, stats.get("p2").average());

        @SuppressWarnings("unchecked")
        AggregationResults<Document> minRatingResults = mock(AggregationResults.class);
        when(minRatingResults.getMappedResults()).thenReturn(List.of(validAgg, nullIdAgg));
        when(mongoTemplate.aggregate(any(Aggregation.class), eq(ReviewDocument.class), eq(Document.class)))
                .thenReturn(minRatingResults);
        assertEquals(Set.of("p1"), repo.findProductIdsWithMinRating(4));

        repo.incrementRelevance("r1");
        repo.decrementRelevance("r1");
        verify(mongoTemplate, org.mockito.Mockito.times(2))
                .updateFirst(any(Query.class), any(Update.class), eq(ReviewDocument.class));
    }

    @Test
    void reviewVoteRepositoryImpl_delegatesAllMethods() {
        ReviewVoteMongoRepository mongo = mock(ReviewVoteMongoRepository.class);
        ReviewVoteRepositoryImpl repo = new ReviewVoteRepositoryImpl(mongo, new ReviewVotePersistenceMapperImpl());
        ReviewVoteDocument doc = ReviewVoteDocument.builder().id("rv1").reviewId("r1").userId("u1").build();

        when(mongo.findByReviewIdAndUserId("r1", "u1")).thenReturn(Optional.of(doc));
        when(mongo.existsByReviewIdAndUserId("r1", "u1")).thenReturn(true);
        when(mongo.save(any())).thenReturn(doc);
        when(mongo.deleteByReviewIdAndUserId("r1", "u1")).thenReturn(1L, 0L);
        when(mongo.findByUserIdAndReviewIdIn("u1", List.of("r1"))).thenReturn(List.of(doc));

        assertTrue(repo.findByReviewIdAndUserId("r1", "u1").isPresent());
        assertTrue(repo.existsByReviewIdAndUserId("r1", "u1"));
        assertEquals("rv1", repo.save(ReviewVote.builder().id("rv1").build()).getId());
        assertTrue(repo.deleteByReviewIdAndUserId("r1", "u1"));
        assertFalse(repo.deleteByReviewIdAndUserId("r1", "u1"));
        assertTrue(repo.findVotedReviewIdsByUser("u1", List.of()).isEmpty());
        assertEquals(Set.of("r1"), repo.findVotedReviewIdsByUser("u1", List.of("r1")));
    }

    @Test
    void sellerApplicationRepositoryImpl_delegatesAllMethods() {
        SellerApplicationMongoRepository mongo = mock(SellerApplicationMongoRepository.class);
        SellerApplicationRepositoryImpl repo = new SellerApplicationRepositoryImpl(
                mongo, new SellerApplicationPersistenceMapperImpl());
        SellerApplicationDocument doc = SellerApplicationDocument.builder().id("sa1").userId("u1").build();

        when(mongo.findById("sa1")).thenReturn(Optional.of(doc));
        when(mongo.existsByUserIdAndStatus("u1", SellerApplication.Status.PENDING)).thenReturn(true);
        when(mongo.findFirstByUserIdOrderByCreatedAtDesc("u1")).thenReturn(Optional.of(doc));
        when(mongo.findAll(any(PageRequest.class))).thenReturn(new PageImpl<>(List.of(doc)));
        when(mongo.findByStatus(eq(SellerApplication.Status.PENDING), any())).thenReturn(new PageImpl<>(List.of(doc)));
        when(mongo.save(any())).thenReturn(doc);

        assertTrue(repo.findById("sa1").isPresent());
        assertTrue(repo.existsByUserIdAndStatus("u1", SellerApplication.Status.PENDING));
        assertTrue(repo.findFirstByUserIdOrderByCreatedAtDesc("u1").isPresent());
        assertEquals(1, repo.findByStatus(null, new PageQuery(0, 10, null)).content().size());
        assertEquals(1, repo.findByStatus(SellerApplication.Status.PENDING, new PageQuery(0, 10, null)).content().size());
        assertEquals("sa1", repo.save(SellerApplication.builder().id("sa1").build()).getId());
    }

    @Test
    void userRepositoryImpl_delegatesAllMethods() {
        UserMongoRepository mongo = mock(UserMongoRepository.class);
        UserRepositoryImpl repo = new UserRepositoryImpl(mongo, new UserPersistenceMapperImpl());
        UserDocument doc = UserDocument.builder().id("u1").email("a@b.com").build();

        when(mongo.findById("u1")).thenReturn(Optional.of(doc));
        when(mongo.findByEmailIgnoreCase("a@b.com")).thenReturn(Optional.of(doc));
        when(mongo.existsByEmailIgnoreCase("a@b.com")).thenReturn(true);
        when(mongo.findAllById(List.of("u1"))).thenReturn(List.of(doc));
        when(mongo.save(any())).thenReturn(doc);

        assertTrue(repo.findById("u1").isPresent());
        assertTrue(repo.findByEmailIgnoreCase("a@b.com").isPresent());
        assertTrue(repo.existsByEmailIgnoreCase("a@b.com"));
        assertEquals(1, repo.findAllByIds(List.of("u1")).size());
        assertEquals("u1", repo.save(User.builder().id("u1").build()).getId());
    }
}
