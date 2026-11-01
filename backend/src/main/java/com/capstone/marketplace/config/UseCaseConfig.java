package com.capstone.marketplace.config;

import com.capstone.marketplace.application.service.AuthService;
import com.capstone.marketplace.application.service.CartService;
import com.capstone.marketplace.application.service.FavoriteService;
import com.capstone.marketplace.application.service.OrderService;
import com.capstone.marketplace.application.service.ProductService;
import com.capstone.marketplace.application.service.ReviewService;
import com.capstone.marketplace.application.port.IdGenerator;
import com.capstone.marketplace.application.port.TokenProvider;
import com.capstone.marketplace.application.service.UserService;
import com.capstone.marketplace.application.usecase.AuthUseCase;
import com.capstone.marketplace.application.usecase.CartUseCase;
import com.capstone.marketplace.application.usecase.FavoriteUseCase;
import com.capstone.marketplace.application.usecase.OrderUseCase;
import com.capstone.marketplace.application.usecase.ProductUseCase;
import com.capstone.marketplace.application.usecase.ReviewUseCase;
import com.capstone.marketplace.application.usecase.UserUseCase;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class UseCaseConfig {

    @Bean
    public AuthService authService(UserRepository userRepository,
                                   PasswordEncoder passwordEncoder,
                                   TokenProvider tokenProvider) {
        return new AuthService(userRepository, passwordEncoder, tokenProvider);
    }

    @Bean
    public AuthUseCase authUseCase(AuthService authService) {
        return new AuthUseCase(authService);
    }

    @Bean
    public UserService userService(UserRepository userRepository,
                                   PasswordEncoder passwordEncoder,
                                   IdGenerator idGenerator) {
        return new UserService(userRepository, passwordEncoder, idGenerator);
    }

    @Bean
    public UserUseCase userUseCase(UserService userService) {
        return new UserUseCase(userService);
    }

    @Bean
    public ProductService productService() {
        return new ProductService();
    }

    @Bean
    public ProductUseCase productUseCase(ProductService productService) {
        return new ProductUseCase(productService);
    }

    @Bean
    public CartService cartService() {
        return new CartService();
    }

    @Bean
    public CartUseCase cartUseCase(CartService cartService) {
        return new CartUseCase(cartService);
    }

    @Bean
    public FavoriteService favoriteService() {
        return new FavoriteService();
    }

    @Bean
    public FavoriteUseCase favoriteUseCase(FavoriteService favoriteService) {
        return new FavoriteUseCase(favoriteService);
    }

    @Bean
    public OrderService orderService() {
        return new OrderService();
    }

    @Bean
    public OrderUseCase orderUseCase(OrderService orderService) {
        return new OrderUseCase(orderService);
    }

    @Bean
    public ReviewService reviewService() {
        return new ReviewService();
    }

    @Bean
    public ReviewUseCase reviewUseCase(ReviewService reviewService) {
        return new ReviewUseCase(reviewService);
    }
}
