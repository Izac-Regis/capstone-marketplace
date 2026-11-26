package com.capstone.marketplace.integration;

import com.capstone.marketplace.application.service.OrderService;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.domain.model.OrderItem;
import com.capstone.marketplace.domain.repository.OrderItemRepository;
import com.capstone.marketplace.domain.repository.OrderRepository;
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

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@ActiveProfiles("test")
@Testcontainers(disabledWithoutDocker = true)
class SellerOrderIsolationIntegrationTest {

    @Container
    static final MongoDBContainer MONGO = new MongoDBContainer("mongo:7.0");

    @DynamicPropertySource
    static void mongoProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", MONGO::getReplicaSetUrl);
    }

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderItemRepository orderItemRepository;

    @Autowired
    private MongoTemplate mongoTemplate;

    @BeforeEach
    void setUp() {
        mongoTemplate.getDb().drop();
        Order order = orderRepository.save(Order.builder()
                .id("order-shared")
                .buyerId("buyer-1")
                .total(new BigDecimal("50.00"))
                .status(Order.OrderStatus.CONFIRMED)
                .paymentStatus(Order.PaymentStatus.APPROVED)
                .createdAt(Instant.parse("2026-01-01T00:00:00Z"))
                .build());
        orderItemRepository.saveAll(List.of(
                OrderItem.builder()
                        .id("item-seller-1")
                        .orderId(order.getId())
                        .productId("prod-1")
                        .sellerId("seller-1")
                        .productName("Produto A")
                        .unitPrice(new BigDecimal("10.00"))
                        .quantity(3)
                        .subtotal(new BigDecimal("30.00"))
                        .build(),
                OrderItem.builder()
                        .id("item-seller-2")
                        .orderId(order.getId())
                        .productId("prod-2")
                        .sellerId("seller-2")
                        .productName("Produto B")
                        .unitPrice(new BigDecimal("20.00"))
                        .quantity(1)
                        .subtotal(new BigDecimal("20.00"))
                        .build()));
    }

    @Test
    @DisplayName("pedido com itens de dois vendedores é isolado por sellerId")
    void sellerOrdersIncludeOnlyTheirOwnItems() {
        var sellerOnePage = orderService.getSellerOrders("seller-1", 0, 20);

        assertThat(sellerOnePage.totalElements()).isEqualTo(1);
        assertThat(sellerOnePage.content()).hasSize(1);
        assertThat(sellerOnePage.content().getFirst().sellerItems())
                .extracting("productId")
                .containsExactly("prod-1");
        assertThat(sellerOnePage.content().getFirst().sellerSubtotal())
                .isEqualByComparingTo("30.00");

        var sellerTwoPage = orderService.getSellerOrders("seller-2", 0, 20);

        assertThat(sellerTwoPage.totalElements()).isEqualTo(1);
        assertThat(sellerTwoPage.content().getFirst().sellerItems())
                .extracting("productId")
                .containsExactly("prod-2");
        assertThat(sellerTwoPage.content().getFirst().sellerSubtotal())
                .isEqualByComparingTo("20.00");
    }

    @Test
    @DisplayName("vendedor sem itens vê lista vazia")
    void sellerWithoutItemsSeesEmptyPage() {
        var page = orderService.getSellerOrders("seller-3", 0, 20);

        assertThat(page.content()).isEmpty();
        assertThat(page.totalElements()).isZero();
    }

    @Test
    @DisplayName("detalhe do pedido do vendedor expõe somente os itens daquele vendedor")
    void sellerOrderDetailIsFilteredBySeller() {
        var sellerOneDetail = orderService.getSellerOrderById("seller-1", "order-shared");
        var sellerTwoDetail = orderService.getSellerOrderById("seller-2", "order-shared");

        assertThat(sellerOneDetail.sellerItems())
                .extracting("productId")
                .containsExactly("prod-1");
        assertThat(sellerOneDetail.sellerSubtotal()).isEqualByComparingTo("30.00");
        assertThat(sellerTwoDetail.sellerItems())
                .extracting("productId")
                .containsExactly("prod-2");
        assertThat(sellerTwoDetail.sellerSubtotal()).isEqualByComparingTo("20.00");

        assertThatThrownBy(() -> orderService.getSellerOrderById("seller-3", "order-shared"))
                .isInstanceOf(ResourceNotFoundException.class)
                .extracting("code")
                .isEqualTo("REQUEST_NOT_FOUND");
    }
}
