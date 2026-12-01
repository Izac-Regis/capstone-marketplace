package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.cart.AddCartItemCommand;
import com.capstone.marketplace.application.dto.cart.UpdateCartItemQuantityCommand;
import com.capstone.marketplace.application.dto.category.CreateCategoryCommand;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.product.CreateProductCommand;
import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;
import com.capstone.marketplace.application.dto.review.CreateReviewCommand;
import com.capstone.marketplace.application.dto.seller.CreateSellerApplicationCommand;
import com.capstone.marketplace.application.dto.user.LoginCommand;
import com.capstone.marketplace.application.dto.user.RegisterUserCommand;
import com.capstone.marketplace.application.dto.user.UpdatePasswordCommand;
import com.capstone.marketplace.application.dto.user.UpdateProfileCommand;
import com.capstone.marketplace.application.service.AuthService;
import com.capstone.marketplace.application.service.CartService;
import com.capstone.marketplace.application.service.CategoryService;
import com.capstone.marketplace.application.service.FavoriteService;
import com.capstone.marketplace.application.service.OrderService;
import com.capstone.marketplace.application.service.ProductService;
import com.capstone.marketplace.application.service.ReviewService;
import com.capstone.marketplace.application.service.SellerApplicationService;
import com.capstone.marketplace.application.service.UserService;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class UseCasesTest {

    @Test
    void authUseCase_delegates() {
        AuthService service = mock(AuthService.class);
        AuthUseCase useCase = new AuthUseCase(service);
        LoginCommand cmd = new LoginCommand("a@b.com", "123");
        useCase.login(cmd);
        verify(service).login(cmd);
    }

    @Test
    void cartUseCase_delegates() {
        CartService service = mock(CartService.class);
        CartUseCase useCase = new CartUseCase(service);
        useCase.getCart("u1");
        AddCartItemCommand addCmd = new AddCartItemCommand("p1", 1);
        useCase.addItem("u1", addCmd);
        UpdateCartItemQuantityCommand updCmd = new UpdateCartItemQuantityCommand(2);
        useCase.updateItemQuantity("u1", "p1", updCmd);
        useCase.removeItem("u1", "p1");
        verify(service).getCart("u1");
        verify(service).addItem("u1", addCmd);
        verify(service).updateItemQuantity("u1", "p1", updCmd);
        verify(service).removeItem("u1", "p1");
    }

    @Test
    void categoryUseCase_delegates() {
        CategoryService service = mock(CategoryService.class);
        CategoryUseCase useCase = new CategoryUseCase(service);
        useCase.listCategories();
        CreateCategoryCommand cmd = new CreateCategoryCommand("Tech", "Desc");
        useCase.createCategory("a1", cmd);
        verify(service).listCategories();
        verify(service).createCategory("a1", cmd);
    }

    @Test
    void favoriteUseCase_delegates() {
        FavoriteService service = mock(FavoriteService.class);
        FavoriteUseCase useCase = new FavoriteUseCase(service);
        useCase.listFavorites("u1", 0, 10);
        useCase.addFavorite("u1", "p1");
        useCase.removeFavorite("u1", "p1");
        verify(service).listFavorites("u1", 0, 10);
        verify(service).addFavorite("u1", "p1");
        verify(service).removeFavorite("u1", "p1");
    }

    @Test
    void orderUseCase_delegates() {
        OrderService service = mock(OrderService.class);
        OrderUseCase useCase = new OrderUseCase(service);
        CheckoutCommand cmd = new CheckoutCommand("PIX", null, false);
        useCase.checkout("b1", cmd);
        useCase.getBuyerOrders("b1", 0, 10);
        useCase.getBuyerOrderById("b1", "o1");
        useCase.getSellerOrders("s1", 0, 10);
        useCase.getSellerOrderById("s1", "o1");
        verify(service).checkout("b1", cmd);
        verify(service).getBuyerOrders("b1", 0, 10);
        verify(service).getBuyerOrderById("b1", "o1");
        verify(service).getSellerOrders("s1", 0, 10);
        verify(service).getSellerOrderById("s1", "o1");
    }

    @Test
    void productUseCase_delegates() {
        ProductService service = mock(ProductService.class);
        ProductUseCase useCase = new ProductUseCase(service);
        ProductSearchQuery q = new ProductSearchQuery(null, List.of(), 0, 10);
        useCase.listProducts(q);
        useCase.getProductById("p1");
        CreateProductCommand create = new CreateProductCommand("N", "D", BigDecimal.TEN, 1);
        useCase.createProduct("s1", create);
        UpdateProductCommand update = new UpdateProductCommand("N", "D", BigDecimal.TEN, 1, true);
        useCase.updateProduct("p1", "s1", update);
        PatchProductCommand patch = new PatchProductCommand("N", null, null, null, null);
        useCase.patchProduct("p1", "s1", patch);
        List<ImageUploadCommand> files = List.of();
        useCase.uploadProductImages("p1", "s1", files);
        useCase.deleteProductImage("p1", "s1", "url");
        verify(service).listProducts(q);
        verify(service).getProductById("p1");
        verify(service).createProduct("s1", create);
        verify(service).updateProduct("p1", "s1", update);
        verify(service).patchProduct("p1", "s1", patch);
        verify(service).uploadProductImages("p1", "s1", files);
        verify(service).deleteProductImage("p1", "s1", "url");
    }

    @Test
    void reviewUseCase_delegates() {
        ReviewService service = mock(ReviewService.class);
        ReviewUseCase useCase = new ReviewUseCase(service);
        useCase.listReviews("p1", 0, 10, "recent", "u1");
        CreateReviewCommand cmd = new CreateReviewCommand(5, "Great");
        useCase.createReview("p1", "u1", cmd);
        useCase.addRelevance("r1", "u1");
        useCase.removeRelevance("r1", "u1");
        verify(service).listReviews("p1", 0, 10, "recent", "u1");
        verify(service).createReview("p1", "u1", cmd);
        verify(service).addRelevance("r1", "u1");
        verify(service).removeRelevance("r1", "u1");
    }

    @Test
    void sellerApplicationUseCase_delegates() {
        SellerApplicationService service = mock(SellerApplicationService.class);
        SellerApplicationUseCase useCase = new SellerApplicationUseCase(service);
        CreateSellerApplicationCommand cmd = new CreateSellerApplicationCommand("Store", "Desc");
        useCase.apply("u1", cmd);
        useCase.findMyApplication("u1");
        useCase.listApplications("PENDING", 0, 10);
        useCase.approve("sa1", "a1");
        useCase.reject("sa1", "a1", "reason");
        verify(service).apply("u1", cmd);
        verify(service).findMyApplication("u1");
        verify(service).listApplications("PENDING", 0, 10);
        verify(service).approve("sa1", "a1");
        verify(service).reject("sa1", "a1", "reason");
    }

    @Test
    void userUseCase_delegates() {
        UserService service = mock(UserService.class);
        UserUseCase useCase = new UserUseCase(service);
        RegisterUserCommand reg = new RegisterUserCommand("Ana", "a@b.com", "123456");
        useCase.register(reg);
        useCase.getProfile("u1");
        UpdateProfileCommand upd = new UpdateProfileCommand("Ana");
        useCase.updateProfile("u1", upd);
        ImageUploadCommand photo = new ImageUploadCommand(
                "a.png", "image/png", 10L, new java.io.ByteArrayInputStream(new byte[0]));
        useCase.updateProfilePhoto("u1", photo);
        UpdatePasswordCommand pwd = new UpdatePasswordCommand("123456");
        useCase.updatePassword("u1", pwd);
        verify(service).register(reg);
        verify(service).getProfile("u1");
        verify(service).updateProfile("u1", upd);
        verify(service).updateProfilePhoto("u1", photo);
        verify(service).updatePassword("u1", pwd);
    }
}
