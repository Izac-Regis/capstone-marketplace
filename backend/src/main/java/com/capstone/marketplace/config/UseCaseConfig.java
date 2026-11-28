package com.capstone.marketplace.config;

import com.capstone.marketplace.application.port.ImageStoragePort;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.application.port.TokenIssuer;
import com.capstone.marketplace.application.service.AuthService;
import com.capstone.marketplace.application.service.CartService;
import com.capstone.marketplace.application.service.CategoryService;
import com.capstone.marketplace.application.service.FavoriteService;
import com.capstone.marketplace.application.service.OrderService;
import com.capstone.marketplace.application.service.ProductService;
import com.capstone.marketplace.application.service.ReviewService;
import com.capstone.marketplace.application.service.SellerApplicationService;
import com.capstone.marketplace.application.service.UserService;
import com.capstone.marketplace.application.usecase.AuthUseCase;
import com.capstone.marketplace.application.usecase.CartUseCase;
import com.capstone.marketplace.application.usecase.CategoryUseCase;
import com.capstone.marketplace.application.usecase.FavoriteUseCase;
import com.capstone.marketplace.application.usecase.OrderUseCase;
import com.capstone.marketplace.application.usecase.ProductUseCase;
import com.capstone.marketplace.application.usecase.ReviewUseCase;
import com.capstone.marketplace.application.usecase.SellerApplicationUseCase;
import com.capstone.marketplace.application.usecase.UserUseCase;
import com.capstone.marketplace.domain.repository.CartItemRepository;
import com.capstone.marketplace.domain.repository.CartRepository;
import com.capstone.marketplace.domain.repository.CategoryRepository;
import com.capstone.marketplace.domain.repository.FavoriteRepository;
import com.capstone.marketplace.domain.repository.OrderItemRepository;
import com.capstone.marketplace.domain.repository.OrderRepository;
import com.capstone.marketplace.domain.repository.PaymentRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.ReviewRepository;
import com.capstone.marketplace.domain.repository.ReviewVoteRepository;
import com.capstone.marketplace.domain.repository.SellerApplicationRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class UseCaseConfig {

    @Bean
    public AuthService authService(UserRepository userRepository, PasswordHasher passwordHasher, TokenIssuer tokenIssuer) {
        return new AuthService(userRepository, passwordHasher, tokenIssuer);
    }

    @Bean
    public AuthUseCase authUseCase(AuthService authService) {
        return new AuthUseCase(authService);
    }

    @Bean
    public UserService userService(UserRepository userRepository, PasswordHasher passwordHasher,
                                   ImageStoragePort imageStoragePort) {
        return new UserService(userRepository, passwordHasher, imageStoragePort);
    }

    @Bean
    public UserUseCase userUseCase(UserService userService) {
        return new UserUseCase(userService);
    }

    @Bean
    public ProductService productService(ProductRepository productRepository, UserRepository userRepository,
                                          ReviewRepository reviewRepository, ImageStoragePort imageStoragePort) {
        return new ProductService(productRepository, userRepository, reviewRepository, imageStoragePort, Clock.systemUTC());
    }

    @Bean
    public ProductUseCase productUseCase(ProductService productService) {
        return new ProductUseCase(productService);
    }

    @Bean
    public CartService cartService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                                   ProductRepository productRepository) {
        return new CartService(cartRepository, cartItemRepository, productRepository);
    }

    @Bean
    public CartUseCase cartUseCase(CartService cartService) {
        return new CartUseCase(cartService);
    }

    @Bean
    public FavoriteService favoriteService(FavoriteRepository favoriteRepository,
                                           ProductRepository productRepository) {
        return new FavoriteService(favoriteRepository, productRepository);
    }

    @Bean
    public FavoriteUseCase favoriteUseCase(FavoriteService favoriteService) {
        return new FavoriteUseCase(favoriteService);
    }

    @Bean
    public OrderService orderService(CartRepository cartRepository, CartItemRepository cartItemRepository,
                                     ProductRepository productRepository, OrderRepository orderRepository,
                                     OrderItemRepository orderItemRepository, PaymentRepository paymentRepository) {
        return new OrderService(cartRepository, cartItemRepository, productRepository,
                orderRepository, orderItemRepository, paymentRepository);
    }

    @Bean
    public OrderUseCase orderUseCase(OrderService orderService) {
        return new OrderUseCase(orderService);
    }

    @Bean
    public ReviewService reviewService(
            ReviewRepository reviewRepository,
            ReviewVoteRepository reviewVoteRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            UserRepository userRepository) {
        return new ReviewService(
                reviewRepository,
                reviewVoteRepository,
                productRepository,
                orderRepository,
                orderItemRepository,
                userRepository);
    }

    @Bean
    public ReviewUseCase reviewUseCase(ReviewService reviewService) {
        return new ReviewUseCase(reviewService);
    }

    @Bean
    public CategoryService categoryService(CategoryRepository categoryRepository) {
        return new CategoryService(categoryRepository);
    }

    @Bean
    public CategoryUseCase categoryUseCase(CategoryService categoryService) {
        return new CategoryUseCase(categoryService);
    }

    @Bean
    public SellerApplicationService sellerApplicationService(SellerApplicationRepository sellerApplicationRepository,
                                                             UserRepository userRepository) {
        return new SellerApplicationService(sellerApplicationRepository, userRepository);
    }

    @Bean
    public SellerApplicationUseCase sellerApplicationUseCase(SellerApplicationService sellerApplicationService) {
        return new SellerApplicationUseCase(sellerApplicationService);
    }
}
