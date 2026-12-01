package com.capstone.marketplace.infrastructure.persistence.mapper;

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
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

class PersistenceMappersTest {

    @Test
    void cartItemMapper_mapsBothWaysAndNull() {
        CartItemPersistenceMapper mapper = new CartItemPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        CartItem domain = CartItem.builder()
                .id("ci1").cartId("c1").productId("p1").quantity(2)
                .build();
        CartItemDocument doc = mapper.toDocument(domain);
        assertEquals("ci1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void cartMapper_mapsBothWaysAndNull() {
        CartPersistenceMapper mapper = new CartPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        Cart domain = Cart.builder()
                .id("c1").userId("u1").status(Cart.CartStatus.ACTIVE).createdAt(now).updatedAt(now)
                .build();
        CartDocument doc = mapper.toDocument(domain);
        assertEquals("c1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void categoryMapper_mapsBothWaysAndNull() {
        CategoryPersistenceMapper mapper = new CategoryPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        Category domain = Category.builder()
                .id("cat1").name("Books").slug("books").description("Desc").createdAt(now).updatedAt(now)
                .build();
        CategoryDocument doc = mapper.toDocument(domain);
        assertEquals("books", doc.getSlug());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void favoriteMapper_mapsBothWaysAndNull() {
        FavoritePersistenceMapper mapper = new FavoritePersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        Favorite domain = Favorite.builder().id("f1").userId("u1").productId("p1").createdAt(now).build();
        FavoriteDocument doc = mapper.toDocument(domain);
        assertEquals("f1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void orderItemMapper_mapsBothWaysAndNull() {
        OrderItemPersistenceMapper mapper = new OrderItemPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        OrderItem domain = OrderItem.builder()
                .id("oi1").orderId("o1").productId("p1").sellerId("s1")
                .productName("Item").productDescription("Desc").productImageUrl("img").productCategory("cat")
                .quantity(3).unitPrice(new BigDecimal("25.00"))
                .subtotal(new BigDecimal("75.00")).snapshottedAt(now)
                .build();
        OrderItemDocument doc = mapper.toDocument(domain);
        assertEquals("oi1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void orderMapper_mapsBothWaysAndNull() {
        OrderPersistenceMapper mapper = new OrderPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        Order domain = Order.builder()
                .id("o1").buyerId("b1").total(new BigDecimal("100.00"))
                .status(Order.OrderStatus.CONFIRMED)
                .paymentStatus(Order.PaymentStatus.APPROVED)
                .createdAt(now)
                .build();
        OrderDocument doc = mapper.toDocument(domain);
        assertEquals("o1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void paymentMapper_mapsBothWaysAndNull() {
        PaymentPersistenceMapper mapper = new PaymentPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        Payment domain = Payment.builder()
                .id("pay1").orderId("o1").buyerId("b1").amount(new BigDecimal("100.00"))
                .method(Payment.PaymentMethod.PIX).status(Payment.PaymentStatus.APPROVED)
                .simulated(true).createdAt(now)
                .build();
        PaymentDocument doc = mapper.toDocument(domain);
        assertEquals("pay1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void productMapper_mapsBothWaysAndNull() {
        ProductPersistenceMapper mapper = new ProductPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        Product domain = Product.builder()
                .id("p1").sellerId("s1").name("Phone").description("Smart").price(new BigDecimal("999.99"))
                .stock(5).images(List.of("img1")).category("Tech").status(Product.ProductStatus.ACTIVE)
                .createdAt(now).updatedAt(now)
                .build();
        ProductDocument doc = mapper.toDocument(domain);
        assertEquals("p1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));

        Product emptyLists = Product.builder().id("p2").images(null).build();
        ProductDocument docNoImages = mapper.toDocument(emptyLists);
        assertNull(docNoImages.getImages());
        assertNull(mapper.toDomain(docNoImages).getImages());
    }

    @Test
    void reviewMapper_mapsBothWaysAndNull() {
        ReviewPersistenceMapper mapper = new ReviewPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        Review domain = Review.builder()
                .id("r1").productId("p1").orderId("o1").userId("u1").rating(5).comment("Great!")
                .relevanceCount(3).createdAt(now)
                .build();
        ReviewDocument doc = mapper.toDocument(domain);
        assertEquals("r1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void reviewVoteMapper_mapsBothWaysAndNull() {
        ReviewVotePersistenceMapper mapper = new ReviewVotePersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        ReviewVote domain = ReviewVote.builder()
                .id("rv1").reviewId("r1").userId("u1").createdAt(now)
                .build();
        ReviewVoteDocument doc = mapper.toDocument(domain);
        assertEquals("rv1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void sellerApplicationMapper_mapsBothWaysAndNull() {
        SellerApplicationPersistenceMapper mapper = new SellerApplicationPersistenceMapperImpl();
        assertNull(mapper.toDocument(null));
        assertNull(mapper.toDomain(null));

        Instant now = Instant.now();
        SellerApplication domain = SellerApplication.builder()
                .id("sa1").userId("u1").storeName("Store").description("Desc")
                .status(SellerApplication.Status.APPROVED).rejectionReason("None")
                .reviewedBy("admin1").reviewedAt(now).createdAt(now).updatedAt(now)
                .build();
        SellerApplicationDocument doc = mapper.toDocument(domain);
        assertEquals("sa1", doc.getId());
        assertEquals(domain, mapper.toDomain(doc));
    }

    @Test
    void userMapper_mapsBothWaysAndNulls() {
        UserPersistenceMapper mapper = new UserPersistenceMapperImpl();
        assertNull(mapper.toDocument((User) null));
        assertNull(mapper.toDomain((UserDocument) null));
        assertNull(mapper.toDocument((User.Profile) null));
        assertNull(mapper.toDomain((UserDocument.Profile) null));
        assertNull(mapper.toDocument((User.Address) null));
        assertNull(mapper.toDomain((UserDocument.Address) null));

        Instant now = Instant.now();
        User.Address addr = User.Address.builder()
                .street("1st").city("SP").state("SP").zipCode("01000").country("BR")
                .build();
        User.Profile profile = User.Profile.builder()
                .phone("11999999999").avatarUrl("url").bio("bio").address(addr)
                .build();
        User domain = User.builder()
                .id("u1").name("User").email("u@test.com").passwordHash("hash")
                .roles(List.of(User.Role.CONSUMER, User.Role.SELLER))
                .profile(profile).status(User.UserStatus.ACTIVE)
                .createdAt(now).updatedAt(now)
                .build();

        UserDocument doc = mapper.toDocument(domain);
        assertNotNull(doc);
        assertEquals(domain, mapper.toDomain(doc));

        User minimal = User.builder().id("u2").roles(null).profile(null).status(null).build();
        UserDocument minDoc = mapper.toDocument(minimal);
        assertNull(minDoc.getRoles());
        assertNull(minDoc.getProfile());
        assertNull(minDoc.getStatus());
        assertEquals(minimal, mapper.toDomain(minDoc));
    }
}
