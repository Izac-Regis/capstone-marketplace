package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.usecase.ProductUseCase;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.CustomUserDetailsService;
import com.capstone.marketplace.infrastructure.security.JwtAuthenticationFilter;
import com.capstone.marketplace.infrastructure.security.JwtTokenProvider;
import com.capstone.marketplace.infrastructure.security.SecurityConfig;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.exception.GlobalExceptionHandler;
import com.capstone.marketplace.presentation.mapper.ProductWebMapperImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ProductController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtTokenProvider.class,
        ProductWebMapperImpl.class,
        GlobalExceptionHandler.class
})
class ProductControllerAuthzWebTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @MockitoBean
    private ProductUseCase productUseCase;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    private String tokenFor(String userId, User.Role... roles) {
        User user = User.builder()
                .id(userId)
                .name("User " + userId)
                .email(userId + "@example.com")
                .passwordHash("hash")
                .roles(List.of(roles))
                .status(User.UserStatus.ACTIVE)
                .build();
        when(customUserDetailsService.loadUserById(userId)).thenReturn(new UserPrincipal(user));
        return jwtTokenProvider.generateToken(
                userId, user.getEmail(), List.of(roles).stream().map(Enum::name).toList());
    }

    @Test
    @DisplayName("POST /v1/products sem token retorna 401 UNAUTHORIZED")
    void createProductWithoutTokenShouldReturn401() throws Exception {
        mockMvc.perform(post("/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Teclado","description":"RGB","price":250.00,"stock":10}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(productUseCase);
    }

    @Test
    @DisplayName("POST /v1/products com CONSUMER retorna 403")
    void createProductAsConsumerShouldReturn403() throws Exception {
        String token = tokenFor("consumer-1", User.Role.CONSUMER);

        mockMvc.perform(post("/v1/products")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Teclado","description":"RGB","price":250.00,"stock":10}
                                """))
                .andExpect(status().isForbidden());

        verifyNoInteractions(productUseCase);
    }

    @Test
    @DisplayName("POST /v1/products com SELLER retorna 201 Created")
    void createProductAsSellerShouldReturn201() throws Exception {
        String token = tokenFor("seller-1", User.Role.CONSUMER, User.Role.SELLER);
        when(productUseCase.createProduct(eq("seller-1"), any()))
                .thenReturn(new ProductResult("p-1", "Teclado", "RGB", new BigDecimal("250.00"), 10, true, "seller-1"));

        mockMvc.perform(post("/v1/products")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Teclado","description":"RGB","price":250.00,"stock":10}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("p-1"))
                .andExpect(jsonPath("$.sellerId").value("seller-1"));
    }

    @Test
    @DisplayName("PUT /v1/products/{id} por outro SELLER retorna 403 PRODUCT_OWNERSHIP_REQUIRED")
    void updateProductByNonOwnerSellerShouldReturn403() throws Exception {
        String token = tokenFor("seller-2", User.Role.SELLER);
        when(productUseCase.updateProduct(eq("p-1"), eq("seller-2"), any()))
                .thenThrow(new ForbiddenException("PRODUCT_OWNERSHIP_REQUIRED",
                        "Somente o vendedor que cadastrou o produto pode editá-lo."));

        mockMvc.perform(put("/v1/products/p-1")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Teclado","description":"RGB","price":250.00,"stock":10,"isActive":true}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("PRODUCT_OWNERSHIP_REQUIRED"));
    }

    @Test
    @DisplayName("PATCH /v1/products/{id} pelo SELLER dono retorna 200 OK")
    void patchProductByOwnerSellerShouldReturn200() throws Exception {
        String token = tokenFor("seller-1", User.Role.SELLER);
        when(productUseCase.patchProduct(eq("p-1"), eq("seller-1"), any()))
                .thenReturn(new ProductResult("p-1", "Teclado", "RGB", new BigDecimal("220.00"), 8, true, "seller-1"));

        mockMvc.perform(patch("/v1/products/p-1")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"price":220.00,"stock":8}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(220.00));
    }
}

