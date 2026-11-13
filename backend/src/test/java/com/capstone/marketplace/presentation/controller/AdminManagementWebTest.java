package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.category.CategoryResult;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.seller.SellerApplicationResult;
import com.capstone.marketplace.application.usecase.CategoryUseCase;
import com.capstone.marketplace.application.usecase.SellerApplicationUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.CustomUserDetailsService;
import com.capstone.marketplace.infrastructure.security.JwtAuthenticationFilter;
import com.capstone.marketplace.infrastructure.security.JwtTokenProvider;
import com.capstone.marketplace.infrastructure.security.SecurityConfig;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.exception.GlobalExceptionHandler;
import com.capstone.marketplace.presentation.mapper.CategoryWebMapperImpl;
import com.capstone.marketplace.presentation.mapper.SellerApplicationWebMapperImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {CategoryController.class, SellerApplicationController.class})
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtTokenProvider.class,
        CategoryWebMapperImpl.class,
        SellerApplicationWebMapperImpl.class,
        GlobalExceptionHandler.class
})
class AdminManagementWebTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @MockitoBean
    private CategoryUseCase categoryUseCase;

    @MockitoBean
    private SellerApplicationUseCase sellerApplicationUseCase;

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
    @DisplayName("GET /v1/categories é público sem token")
    void listCategoriesIsPublic() throws Exception {
        when(categoryUseCase.listCategories()).thenReturn(List.of(
                new CategoryResult("cat-1", "Eletrônicos", "eletronicos", "Desc", Instant.now())));

        mockMvc.perform(get("/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].slug").value("eletronicos"));
    }

    @Test
    @DisplayName("POST /v1/admin/categories sem token retorna 401 UNAUTHORIZED")
    void createCategoryWithoutAuthReturns401() throws Exception {
        mockMvc.perform(post("/v1/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Eletrônicos","description":"Hardware"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));

        verifyNoInteractions(categoryUseCase);
    }

    @Test
    @DisplayName("POST /v1/admin/categories com SELLER retorna 403 ADMIN_ROLE_REQUIRED")
    void createCategoryAsSellerReturns403() throws Exception {
        String token = tokenFor("seller-1", User.Role.SELLER);

        mockMvc.perform(post("/v1/admin/categories")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Eletrônicos","description":"Hardware"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ADMIN_ROLE_REQUIRED"));

        verifyNoInteractions(categoryUseCase);
    }

    @Test
    @DisplayName("POST /v1/admin/categories com ADMIN retorna 201 Created")
    void createCategoryAsAdminReturns201() throws Exception {
        String token = tokenFor("admin-1", User.Role.ADMIN);
        when(categoryUseCase.createCategory(eq("admin-1"), any())).thenReturn(
                new CategoryResult("cat-1", "Eletrônicos", "eletronicos", "Hardware", Instant.now()));

        mockMvc.perform(post("/v1/admin/categories")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Eletrônicos","description":"Hardware"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value("eletronicos"));
    }

    @Test
    @DisplayName("GET /v1/admin/seller-applications com CONSUMER retorna 403 ADMIN_ROLE_REQUIRED")
    void listSellerApplicationsAsConsumerReturns403() throws Exception {
        String token = tokenFor("consumer-1", User.Role.CONSUMER);

        mockMvc.perform(get("/v1/admin/seller-applications")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ADMIN_ROLE_REQUIRED"));

        verifyNoInteractions(sellerApplicationUseCase);
    }

    @Test
    @DisplayName("GET /v1/admin/seller-applications e PATCH approve com ADMIN retornam 200 OK")
    void adminCanListAndApproveSellerApplications() throws Exception {
        String token = tokenFor("admin-1", User.Role.ADMIN);
        SellerApplicationResult app = new SellerApplicationResult(
                "app-1", "u-1", "Ana", "Loja Ana", "Desc", "PENDING", null, null, null, Instant.now());
        when(sellerApplicationUseCase.listApplications(any(), anyInt(), anyInt()))
                .thenReturn(new PageResult<>(List.of(app), 0, 20, 1, 1L));
        when(sellerApplicationUseCase.approve("app-1", "admin-1"))
                .thenReturn(new SellerApplicationResult(
                        "app-1", "u-1", "Ana", "Loja Ana", "Desc", "APPROVED", null, "admin-1", Instant.now(), Instant.now()));

        mockMvc.perform(get("/v1/admin/seller-applications")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].status").value("PENDING"));

        mockMvc.perform(patch("/v1/admin/seller-applications/app-1/approve")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }
}
