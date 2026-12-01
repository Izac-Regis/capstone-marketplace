package com.capstone.marketplace.infrastructure.seed;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.domain.model.Category;
import com.capstone.marketplace.domain.model.Favorite;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.CategoryRepository;
import com.capstone.marketplace.domain.repository.FavoriteRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.DefaultApplicationArguments;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DevDataSeederTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private FavoriteRepository favoriteRepository;

    @Mock
    private PasswordHasher passwordHasher;

    private DevDataSeeder seeder;

    @BeforeEach
    void setUp() {
        seeder = new DevDataSeeder(
                userRepository, categoryRepository, productRepository, favoriteRepository, passwordHasher);
        lenient().when(passwordHasher.hash(anyString())).thenReturn("hashed");
    }

    @Test
    void run_createsAllSeedDataWhenDatabaseIsEmpty() {
        User savedSeller = User.builder().id("seller-1").email("seller@marketplace.dev").build();
        User savedBuyer = User.builder().id("buyer-1").email("buyer@marketplace.dev").build();
        User savedAdmin = User.builder().id("admin-1").email("admin@marketplace.dev").build();

        when(userRepository.findByEmailIgnoreCase("seller@marketplace.dev"))
                .thenReturn(Optional.empty());
        when(userRepository.findByEmailIgnoreCase("buyer@marketplace.dev"))
                .thenReturn(Optional.empty(), Optional.of(savedBuyer));
        when(userRepository.findByEmailIgnoreCase("admin@marketplace.dev"))
                .thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenReturn(savedSeller, savedBuyer, savedAdmin);

        when(categoryRepository.existsBySlug(anyString())).thenReturn(false);
        when(productRepository.findByFilter(any(), anyList(), anyInt(), anyInt()))
                .thenReturn(new PageResult<>(List.of(), 0, 1, 0, 0));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId("prod-" + p.getName());
            return p;
        });
        when(favoriteRepository.existsByUserIdAndProductId("buyer-1", "prod-Fone Bluetooth Pro"))
                .thenReturn(false);

        seeder.run(new DefaultApplicationArguments());

        verify(userRepository, times(3)).save(any(User.class));
        verify(categoryRepository, times(5)).save(any(Category.class));
        verify(productRepository, times(6)).save(any(Product.class));
        verify(favoriteRepository).save(any(Favorite.class));
    }

    @Test
    void run_skipsExistingUsersCategoriesProductsAndFavorites() {
        User existingSeller = User.builder().id("seller-1").email("seller@marketplace.dev").build();
        User existingBuyer = User.builder().id("buyer-1").email("buyer@marketplace.dev").build();
        User existingAdmin = User.builder().id("admin-1").email("admin@marketplace.dev").build();

        when(userRepository.findByEmailIgnoreCase("seller@marketplace.dev")).thenReturn(Optional.of(existingSeller));
        when(userRepository.findByEmailIgnoreCase("buyer@marketplace.dev")).thenReturn(Optional.of(existingBuyer));
        when(userRepository.findByEmailIgnoreCase("admin@marketplace.dev")).thenReturn(Optional.of(existingAdmin));
        when(categoryRepository.existsBySlug(anyString())).thenReturn(true);
        when(productRepository.findByFilter(any(), anyList(), anyInt(), anyInt()))
                .thenReturn(new PageResult<>(List.of(Product.builder().id("p1").build()), 0, 1, 1, 1));

        seeder.run(new DefaultApplicationArguments());

        verify(userRepository, never()).save(any());
        verify(categoryRepository, never()).save(any());
        verify(productRepository, never()).save(any());
        verify(favoriteRepository, never()).save(any());
    }

    @Test
    void run_handlesNullSellerOrMissingIdsGracefully() {
        when(userRepository.findByEmailIgnoreCase("seller@marketplace.dev"))
                .thenReturn(Optional.of(User.builder().id(null).build()));
        when(userRepository.findByEmailIgnoreCase("buyer@marketplace.dev"))
                .thenReturn(Optional.of(User.builder().id("b1").build()));
        when(userRepository.findByEmailIgnoreCase("admin@marketplace.dev"))
                .thenReturn(Optional.of(User.builder().id("a1").build()));
        when(categoryRepository.existsBySlug(anyString())).thenReturn(true);

        seeder.run(new DefaultApplicationArguments());

        verify(productRepository, never()).findByFilter(any(), anyList(), anyInt(), anyInt());

        // Also cover null seller
        when(userRepository.findByEmailIgnoreCase("seller@marketplace.dev")).thenReturn(Optional.empty());
        when(userRepository.save(any(User.class))).thenReturn(null);
        seeder.run(new DefaultApplicationArguments());
        verify(productRepository, never()).save(any());
    }

    @Test
    void run_skipsFavoriteWhenProductIdOrBuyerMissingOrFavoriteAlreadyExists() {
        User seller = User.builder().id("seller-1").build();
        when(userRepository.findByEmailIgnoreCase("seller@marketplace.dev")).thenReturn(Optional.of(seller));
        when(userRepository.findByEmailIgnoreCase("admin@marketplace.dev"))
                .thenReturn(Optional.of(User.builder().id("a1").build()));
        when(categoryRepository.existsBySlug(anyString())).thenReturn(true);
        when(productRepository.findByFilter(any(), anyList(), anyInt(), anyInt()))
                .thenReturn(new PageResult<>(List.of(), 0, 1, 0, 0));

        // Case 1: saved product has null id
        when(userRepository.findByEmailIgnoreCase("buyer@marketplace.dev"))
                .thenReturn(Optional.of(User.builder().id("b1").build()));
        when(productRepository.save(any(Product.class))).thenReturn(Product.builder().id(null).build());
        seeder.run(new DefaultApplicationArguments());
        verify(favoriteRepository, never()).save(any());

        // Case 2: saved product is null
        when(productRepository.save(any(Product.class))).thenReturn(null);
        seeder.run(new DefaultApplicationArguments());
        verify(favoriteRepository, never()).save(any());

        // Case 3: buyer missing when seeding favorite
        when(productRepository.save(any(Product.class))).thenReturn(Product.builder().id("p1").name("P").build());
        when(userRepository.findByEmailIgnoreCase("buyer@marketplace.dev"))
                .thenReturn(Optional.of(User.builder().id("b1").build()), Optional.empty());
        seeder.run(new DefaultApplicationArguments());
        verify(favoriteRepository, never()).save(any());

        // Case 4: buyer has null id
        when(userRepository.findByEmailIgnoreCase("buyer@marketplace.dev"))
                .thenReturn(Optional.of(User.builder().id("b1").build()), Optional.of(User.builder().id(null).build()));
        seeder.run(new DefaultApplicationArguments());
        verify(favoriteRepository, never()).save(any());

        // Case 5: favorite already exists
        when(userRepository.findByEmailIgnoreCase("buyer@marketplace.dev"))
                .thenReturn(Optional.of(User.builder().id("b1").build()));
        when(favoriteRepository.existsByUserIdAndProductId("b1", "p1")).thenReturn(true);
        seeder.run(new DefaultApplicationArguments());
        verify(favoriteRepository, never()).save(any());
    }
}
