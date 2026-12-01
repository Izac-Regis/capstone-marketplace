package com.capstone.marketplace.presentation.controller;

import com.capstone.marketplace.application.dto.cart.CartResult;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.favorite.FavoriteItemResult;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductImagesResult;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.seller.SellerApplicationResult;
import com.capstone.marketplace.application.dto.user.UserResult;
import com.capstone.marketplace.application.usecase.CartUseCase;
import com.capstone.marketplace.application.usecase.FavoriteUseCase;
import com.capstone.marketplace.application.usecase.ProductUseCase;
import com.capstone.marketplace.application.usecase.SellerApplicationUseCase;
import com.capstone.marketplace.application.usecase.UserUseCase;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.infrastructure.security.UserPrincipal;
import com.capstone.marketplace.presentation.dto.cart.CartItemQuantityRequest;
import com.capstone.marketplace.presentation.dto.cart.CartItemRequest;
import com.capstone.marketplace.presentation.dto.product.ProductCreateRequest;
import com.capstone.marketplace.presentation.dto.product.ProductPatchRequest;
import com.capstone.marketplace.presentation.dto.product.ProductUpdateRequest;
import com.capstone.marketplace.presentation.dto.seller.SellerApplicationRejectRequest;
import com.capstone.marketplace.presentation.dto.seller.SellerApplicationRequest;
import com.capstone.marketplace.presentation.dto.user.UpdatePasswordRequest;
import com.capstone.marketplace.presentation.dto.user.UpdateProfileRequest;
import com.capstone.marketplace.presentation.dto.user.UserRegisterRequest;
import com.capstone.marketplace.presentation.mapper.CartWebMapperImpl;
import com.capstone.marketplace.presentation.mapper.FavoriteWebMapperImpl;
import com.capstone.marketplace.presentation.mapper.ProductWebMapperImpl;
import com.capstone.marketplace.presentation.mapper.SellerApplicationWebMapperImpl;
import com.capstone.marketplace.presentation.mapper.UserWebMapperImpl;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ControllersUnitTest {

    private UserPrincipal principal() {
        return new UserPrincipal(User.builder()
                .id("u1").email("u@test.com").passwordHash("h")
                .roles(List.of(User.Role.CONSUMER, User.Role.SELLER, User.Role.ADMIN))
                .status(User.UserStatus.ACTIVE)
                .build());
    }

    @Test
    void favoriteController_coversAllEndpoints() {
        FavoriteUseCase useCase = mock(FavoriteUseCase.class);
        FavoriteController controller = new FavoriteController(useCase, new FavoriteWebMapperImpl());
        when(useCase.listFavorites("u1", 0, 20))
                .thenReturn(new PageResult<>(List.of(new FavoriteItemResult("p1", "P", BigDecimal.TEN, true)), 0, 20, 1, 1));

        assertEquals(HttpStatus.OK, controller.listFavorites(principal(), 0, 20).getStatusCode());
        assertEquals(HttpStatus.NO_CONTENT, controller.addFavorite(principal(), "p1").getStatusCode());
        assertEquals(HttpStatus.NO_CONTENT, controller.removeFavorite(principal(), "p1").getStatusCode());
        verify(useCase).addFavorite("u1", "p1");
        verify(useCase).removeFavorite("u1", "p1");
    }

    @Test
    void cartController_coversAllEndpoints() {
        CartUseCase useCase = mock(CartUseCase.class);
        CartController controller = new CartController(useCase, new CartWebMapperImpl());
        CartResult cart = new CartResult("c1", "u1", List.of(), BigDecimal.ZERO);
        when(useCase.getCart("u1")).thenReturn(cart);
        when(useCase.addItem(eq("u1"), any())).thenReturn(cart);
        when(useCase.updateItemQuantity(eq("u1"), eq("p1"), any())).thenReturn(cart);

        assertEquals(HttpStatus.OK, controller.getCart(principal()).getStatusCode());
        assertEquals(HttpStatus.OK, controller.addItem(principal(), new CartItemRequest("p1", 1)).getStatusCode());
        assertEquals(HttpStatus.OK,
                controller.updateItemQuantity(principal(), "p1", new CartItemQuantityRequest(2)).getStatusCode());
        assertEquals(HttpStatus.NO_CONTENT, controller.removeItem(principal(), "p1").getStatusCode());
    }

    @Test
    void productController_coversAllEndpoints() throws Exception {
        ProductUseCase useCase = mock(ProductUseCase.class);
        ProductController controller = new ProductController(useCase, new ProductWebMapperImpl());
        Instant now = Instant.now();

        ProductDetailResult detail = new ProductDetailResult(
                "p1", "N", "D", BigDecimal.TEN, 5, true, List.of(), "cat", now, null, 0.0, 0);
        when(useCase.listProducts(any())).thenReturn(new PageResult<>(List.of(detail), 0, 10, 1, 1));
        when(useCase.getProductById("p1")).thenReturn(detail);
        ProductResult created = new ProductResult("p1", "N", "D", BigDecimal.TEN, 5, true, "u1");
        when(useCase.createProduct(eq("u1"), any())).thenReturn(created);
        when(useCase.updateProduct(eq("p1"), eq("u1"), any())).thenReturn(created);
        when(useCase.patchProduct(eq("p1"), eq("u1"), any())).thenReturn(created);
        when(useCase.uploadProductImages(eq("p1"), eq("u1"), any()))
                .thenReturn(new ProductImagesResult("p1", List.of("img1")));
        when(useCase.deleteProductImage("p1", "u1", "img1"))
                .thenReturn(new ProductImagesResult("p1", List.of()));

        assertEquals(HttpStatus.OK, controller.listProducts(Map.of()).getStatusCode());
        assertEquals(HttpStatus.OK, controller.getProductById("p1").getStatusCode());
        assertEquals(HttpStatus.CREATED,
                controller.createProduct(principal(), new ProductCreateRequest("N", "D", BigDecimal.TEN, 5)).getStatusCode());
        assertEquals(HttpStatus.OK,
                controller.updateProduct("p1", principal(), new ProductUpdateRequest("N", "D", BigDecimal.TEN, 5, true)).getStatusCode());
        assertEquals(HttpStatus.OK,
                controller.patchProduct("p1", principal(), new ProductPatchRequest("N", null, null, null, null)).getStatusCode());

        MockMultipartFile file = new MockMultipartFile("files", "a.png", "image/png", new byte[]{1, 2});
        assertEquals(HttpStatus.CREATED,
                controller.uploadProductImages("p1", principal(), List.of(file)).getStatusCode());
        assertEquals(HttpStatus.OK, controller.deleteProductImage("p1", principal(), "img1").getStatusCode());

        MultipartFile broken = mock(MultipartFile.class);
        when(broken.getInputStream()).thenThrow(new IOException("io"));
        assertThrows(UncheckedIOException.class,
                () -> controller.uploadProductImages("p1", principal(), List.of(broken)));
    }

    @Test
    void sellerApplicationController_coversAllEndpoints() {
        SellerApplicationUseCase useCase = mock(SellerApplicationUseCase.class);
        SellerApplicationController controller = new SellerApplicationController(
                useCase, new SellerApplicationWebMapperImpl());
        SellerApplicationResult res = new SellerApplicationResult(
                "sa1", "u1", "Ana", "Loja", "Desc", "PENDING", null, null, null, Instant.now());

        when(useCase.apply(eq("u1"), any())).thenReturn(res);
        when(useCase.findMyApplication("u1")).thenReturn(res);
        when(useCase.listApplications(any(), anyInt(), anyInt())).thenReturn(new PageResult<>(List.of(res), 0, 20, 1, 1));
        when(useCase.approve("sa1", "u1")).thenReturn(res);
        when(useCase.reject(eq("sa1"), eq("u1"), any())).thenReturn(res);

        assertEquals(HttpStatus.CREATED,
                controller.apply(principal(), new SellerApplicationRequest("Loja", "Desc")).getStatusCode());
        assertEquals(HttpStatus.OK, controller.getMyApplication(principal()).getStatusCode());
        assertEquals(HttpStatus.OK, controller.listApplications("PENDING", 0, 20).getStatusCode());
        assertEquals(HttpStatus.OK, controller.approve("sa1", principal()).getStatusCode());
        assertEquals(HttpStatus.OK, controller.reject("sa1", principal(), null).getStatusCode());
        assertEquals(HttpStatus.OK,
                controller.reject("sa1", principal(), new SellerApplicationRejectRequest("reason")).getStatusCode());
    }

    @Test
    void userController_coversAllEndpoints() throws Exception {
        UserUseCase useCase = mock(UserUseCase.class);
        UserController controller = new UserController(useCase, new UserWebMapperImpl());
        UserResult res = new UserResult("u1", "Ana", "a@b.com", "CONSUMER", Instant.now(), null);

        when(useCase.register(any())).thenReturn(res);
        when(useCase.getProfile("u1")).thenReturn(res);
        when(useCase.updateProfile(eq("u1"), any())).thenReturn(res);
        when(useCase.updateProfilePhoto(eq("u1"), any())).thenReturn(res);
        when(useCase.updatePassword(eq("u1"), any())).thenReturn(res);

        assertEquals(HttpStatus.CREATED,
                controller.register(new UserRegisterRequest("Ana", "a@b.com", "123456")).getStatusCode());
        assertEquals(HttpStatus.OK, controller.getProfile(principal()).getStatusCode());
        assertEquals(HttpStatus.OK, controller.updateProfile(principal(), new UpdateProfileRequest("Ana")).getStatusCode());
        MockMultipartFile photo = new MockMultipartFile("file", "a.png", "image/png", new byte[]{1});
        assertEquals(HttpStatus.OK, controller.updateProfilePhoto(principal(), photo).getStatusCode());
        assertEquals(HttpStatus.OK, controller.updatePassword(principal(), new UpdatePasswordRequest("123456")).getStatusCode());

        MultipartFile broken = mock(MultipartFile.class);
        when(broken.getInputStream()).thenThrow(new IOException("io"));
        assertThrows(UncheckedIOException.class, () -> controller.updateProfilePhoto(principal(), broken));
    }
}
