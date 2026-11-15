package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.SellerSummary;
import com.capstone.marketplace.application.dto.review.ReviewAuthor;
import com.capstone.marketplace.application.dto.review.ReviewResult;
import com.capstone.marketplace.application.usecase.OrderUseCase;
import com.capstone.marketplace.application.usecase.ProductUseCase;
import com.capstone.marketplace.application.usecase.ReviewUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.CustomUserDetailsService;
import com.capstone.marketplace.infrastructure.security.JwtAuthenticationFilter;
import com.capstone.marketplace.infrastructure.security.JwtTokenProvider;
import com.capstone.marketplace.infrastructure.security.SecurityConfig;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.exception.GlobalExceptionHandler;
import com.capstone.marketplace.presentation.mapper.OrderWebMapperImpl;
import com.capstone.marketplace.presentation.mapper.ProductWebMapperImpl;
import com.capstone.marketplace.presentation.mapper.ReviewWebMapperImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ProductController.class, OrderController.class, ReviewController.class})
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtTokenProvider.class,
        ProductWebMapperImpl.class,
        OrderWebMapperImpl.class,
        ReviewWebMapperImpl.class,
        GlobalExceptionHandler.class
})
class AuthzMiddlewareWebTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @MockitoBean
    private ProductUseCase productUseCase;

    @MockitoBean
    private OrderUseCase orderUseCase;

    @MockitoBean
    private ReviewUseCase reviewUseCase;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    private String tokenFor(String userId, User.UserStatus status, User.Role... roles) {
        User user = User.builder()
                .id(userId)
                .name("User " + userId)
                .email(userId + "@example.com")
                .passwordHash("hash")
                .roles(List.of(roles))
                .status(status)
                .build();
        when(customUserDetailsService.loadUserById(userId)).thenReturn(new UserPrincipal(user));
        return jwtTokenProvider.generateToken(
                userId, user.getEmail(), List.of(roles).stream().map(Enum::name).toList());
    }

    @Test
    @DisplayName("GET /v1/products e GET /v1/products/{id} são públicos sem autenticação")
    void productSearchAndDetailsArePublic() throws Exception {
        when(productUseCase.listProducts(any())).thenReturn(new PageResult<>(List.of(), 0, 10, 1, 0L));
        when(productUseCase.getProductById("prod-1")).thenReturn(new ProductDetailResult(
                "prod-1", "Teclado", "RGB", new BigDecimal("250.00"), 5, true,
                List.of(), "Periféricos", Instant.now(), new SellerSummary("s-1", "Loja")));

        mockMvc.perform(get("/v1/products"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/v1/products/prod-1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value("prod-1"));
    }

    @Test
    @DisplayName("POST /v1/orders/checkout sem token retorna 401 UNAUTHORIZED")
    void checkoutWithoutAuthReturns401() throws Exception {
        mockMvc.perform(post("/v1/orders/checkout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"paymentMethod":"PIX"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(orderUseCase);
    }

    @Test
    @DisplayName("POST /v1/orders/checkout com usuário autenticado retorna 201 Created")
    void checkoutWithAuthenticatedConsumerReturns201() throws Exception {
        String token = tokenFor("buyer-1", User.UserStatus.ACTIVE, User.Role.CONSUMER);
        when(orderUseCase.checkout(eq("buyer-1"), any())).thenReturn(new CheckoutResult(
                "ord-1", "buyer-1", "CONFIRMED", "APPROVED", "PIX",
                List.of(), new BigDecimal("100.00"), Instant.now()));

        mockMvc.perform(post("/v1/orders/checkout")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"paymentMethod":"PIX"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("ord-1"));
    }

    @Test
    @DisplayName("POST /v1/products/{id}/reviews sem token retorna 401 UNAUTHORIZED")
    void createReviewWithoutAuthReturns401() throws Exception {
        mockMvc.perform(post("/v1/products/prod-1/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nota":5,"comment":"Excelente"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(reviewUseCase);
    }

    @Test
    @DisplayName("POST /v1/products/{id}/reviews e PUT /v1/reviews/{id}/relevance autenticados funcionam")
    void createReviewAndRelevanceWithAuthSucceed() throws Exception {
        String token = tokenFor("buyer-1", User.UserStatus.ACTIVE, User.Role.CONSUMER);
        when(reviewUseCase.createReview(eq("prod-1"), eq("buyer-1"), any())).thenReturn(
                new ReviewResult("rev-1", "prod-1",
                        new ReviewAuthor("buyer-1", "Ana"), 5, "Excelente", 0, Instant.now()));

        mockMvc.perform(post("/v1/products/prod-1/reviews")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nota":5,"comment":"Excelente"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("rev-1"));

        mockMvc.perform(put("/v1/reviews/rev-1/relevance")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("GET /v1/orders/seller com CONSUMER retorna 403 SELLER_ROLE_REQUIRED")
    void sellerOrdersAsConsumerReturns403() throws Exception {
        String token = tokenFor("buyer-1", User.UserStatus.ACTIVE, User.Role.CONSUMER);

        mockMvc.perform(get("/v1/orders/seller")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("SELLER_ROLE_REQUIRED"));

        verifyNoInteractions(orderUseCase);
    }

    @Test
    @DisplayName("GET /v1/orders/seller com SELLER retorna 200 OK")
    void sellerOrdersAsSellerReturns200() throws Exception {
        String token = tokenFor("seller-1", User.UserStatus.ACTIVE, User.Role.SELLER);
        when(orderUseCase.getSellerOrders(eq("seller-1"), anyInt(), anyInt()))
                .thenReturn(new PageResult<>(List.of(), 0, 20, 0, 0L));

        mockMvc.perform(get("/v1/orders/seller")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Token de usuário INACTIVE é rejeitado com 401 UNAUTHORIZED")
    void inactiveUserTokenReturns401() throws Exception {
        String token = tokenFor("inactive-1", User.UserStatus.INACTIVE, User.Role.CONSUMER);

        mockMvc.perform(post("/v1/orders/checkout")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"paymentMethod":"PIX"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    @DisplayName("PUT e PATCH /v1/products/{id} exigem autenticação (401) e papel SELLER (403 SELLER_ROLE_REQUIRED)")
    void productEditionRequiresAuthAndSellerRole() throws Exception {
        String consumerToken = tokenFor("buyer-1", User.UserStatus.ACTIVE, User.Role.CONSUMER);

        mockMvc.perform(put("/v1/products/prod-1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Teclado","description":"RGB","price":250.00,"stock":10,"isActive":true}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(patch("/v1/products/prod-1")
                        .header("Authorization", "Bearer " + consumerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"price":200.00}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("SELLER_ROLE_REQUIRED"));

        verifyNoInteractions(productUseCase);
    }

    @Test
    @DisplayName("Rotas /v1/admin/** retornam 401 sem token e 403 ADMIN_ROLE_REQUIRED para CONSUMER e SELLER")
    void adminRoutesRejectUnauthenticatedAndNonAdminUsers() throws Exception {
        String consumerToken = tokenFor("buyer-1", User.UserStatus.ACTIVE, User.Role.CONSUMER);
        String sellerToken = tokenFor("seller-1", User.UserStatus.ACTIVE, User.Role.SELLER);

        mockMvc.perform(get("/v1/admin/seller-applications"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        mockMvc.perform(post("/v1/admin/categories")
                        .header("Authorization", "Bearer " + consumerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Eletrônicos"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ADMIN_ROLE_REQUIRED"));

        mockMvc.perform(get("/v1/admin/seller-applications")
                        .header("Authorization", "Bearer " + sellerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ADMIN_ROLE_REQUIRED"));
    }
}
