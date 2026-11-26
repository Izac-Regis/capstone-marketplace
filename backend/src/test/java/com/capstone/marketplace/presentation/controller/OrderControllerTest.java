package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderResult;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.order.SellerOrderResult;
import com.capstone.marketplace.application.usecase.OrderUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.dto.common.PageResponse;
import com.capstone.marketplace.presentation.dto.order.BuyerOrderResponse;
import com.capstone.marketplace.presentation.dto.order.CheckoutRequest;
import com.capstone.marketplace.presentation.dto.order.CheckoutResponse;
import com.capstone.marketplace.presentation.dto.order.SellerOrderResponse;
import com.capstone.marketplace.presentation.mapper.OrderWebMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderControllerTest {

    @Mock private OrderUseCase orderUseCase;
    @Mock private OrderWebMapper mapper;

    private OrderController controller;

    @BeforeEach
    void setUp() {
        controller = new OrderController(orderUseCase, mapper);
    }

    @Test
    @DisplayName("POST /v1/orders/checkout: retorna 201 Created com CheckoutResponse")
    void checkout_returnsCreated() {
        CheckoutRequest request = new CheckoutRequest("CREDIT_CARD_MOCK");
        CheckoutCommand command = new CheckoutCommand("CREDIT_CARD_MOCK");
        Instant now = Instant.parse("2026-01-01T12:00:00Z");
        CheckoutResult result = new CheckoutResult(
                "order-1", "buyer-1", "CONFIRMED", "APPROVED", "CREDIT_CARD_MOCK",
                List.of(), new BigDecimal("100.00"), now);
        CheckoutResponse response = new CheckoutResponse(
                "order-1", "buyer-1", "CONFIRMED", "APPROVED", "CREDIT_CARD_MOCK",
                List.of(), new BigDecimal("100.00"), now);

        when(mapper.toCommand(request)).thenReturn(command);
        when(orderUseCase.checkout("buyer-1", command)).thenReturn(result);
        when(mapper.toResponse(result)).thenReturn(response);

        ResponseEntity<CheckoutResponse> actual = controller.checkout(principal("buyer-1"), request);

        assertThat(actual.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(actual.getBody()).isSameAs(response);
        verify(orderUseCase).checkout("buyer-1", command);
    }

    @Test
    @DisplayName("GET /v1/orders e GET /v1/orders/seller: delegam paginação corretamente")
    void listOrders_delegatesToUseCase() {
        PageResult<BuyerOrderResult> buyerPage = new PageResult<>(List.of(), 0, 20, 0, 0);
        PageResponse<BuyerOrderResponse> buyerResp = new PageResponse<>(List.of(), 0, 20, 0, 0);
        when(orderUseCase.getBuyerOrders("buyer-1", 0, 20)).thenReturn(buyerPage);
        when(mapper.toBuyerPageResponse(buyerPage)).thenReturn(buyerResp);

        ResponseEntity<PageResponse<BuyerOrderResponse>> actualBuyer =
                controller.getBuyerOrders(principal("buyer-1"), 0, 20);
        assertThat(actualBuyer.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(actualBuyer.getBody()).isSameAs(buyerResp);

        PageResult<SellerOrderResult> sellerPage = new PageResult<>(List.of(), 0, 20, 0, 0);
        PageResponse<SellerOrderResponse> sellerResp = new PageResponse<>(List.of(), 0, 20, 0, 0);
        when(orderUseCase.getSellerOrders("seller-1", 0, 20)).thenReturn(sellerPage);
        when(mapper.toSellerPageResponse(sellerPage)).thenReturn(sellerResp);

        ResponseEntity<PageResponse<SellerOrderResponse>> actualSeller =
                controller.getSellerOrders(principal("seller-1"), 0, 20);
        assertThat(actualSeller.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(actualSeller.getBody()).isSameAs(sellerResp);
    }

    @Test
    @DisplayName("GET /v1/orders/{requestId}: delega a consulta usando o id do comprador autenticado")
    void getOrderById_delegatesAuthenticatedBuyerId() {
        Instant createdAt = Instant.parse("2026-01-01T12:00:00Z");
        BuyerOrderResult result = new BuyerOrderResult(
                "order-1", "CONFIRMED", "APPROVED", List.of(), new BigDecimal("150.00"), createdAt);
        BuyerOrderResponse response = new BuyerOrderResponse(
                "order-1", "CONFIRMED", "APPROVED", List.of(), new BigDecimal("150.00"), createdAt);

        when(orderUseCase.getBuyerOrderById("buyer-1", "order-1")).thenReturn(result);
        when(mapper.toResponse(result)).thenReturn(response);

        ResponseEntity<BuyerOrderResponse> actual =
                controller.getBuyerOrderById(principal("buyer-1"), "order-1");

        assertThat(actual.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(actual.getBody()).isSameAs(response);
        verify(orderUseCase).getBuyerOrderById("buyer-1", "order-1");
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
