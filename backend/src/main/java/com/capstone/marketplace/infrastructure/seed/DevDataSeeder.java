package com.capstone.marketplace.infrastructure.seed;

import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.port.PasswordHasher;
import com.capstone.marketplace.domain.model.Category;
import com.capstone.marketplace.domain.model.Favorite;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.CategoryRepository;
import com.capstone.marketplace.domain.repository.FavoriteRepository;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

/**
 * Popula o banco com dados de desenvolvimento (usuários, categorias, produtos e favoritos)
 * quando ainda não existem. Executado apenas no perfil {@code dev}.
 */
@Slf4j
@Component
@Profile("dev")
@RequiredArgsConstructor
public class DevDataSeeder implements ApplicationRunner {

    private static final String SELLER_EMAIL = "seller@marketplace.dev";
    private static final String BUYER_EMAIL = "buyer@marketplace.dev";
    private static final String ADMIN_EMAIL = "admin@marketplace.dev";
    private static final String DEFAULT_PASSWORD = "Senha@123";
    private static final String PRODUCT_PLACEHOLDER =
            "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E"
                    + "%3Crect width='600' height='400' fill='%23f1f5f9'/%3E"
                    + "%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' "
                    + "font-family='sans-serif' font-size='28' fill='%2394a3b8'%3EProduto%3C/text%3E"
                    + "%3C/svg%3E";

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final FavoriteRepository favoriteRepository;
    private final PasswordHasher passwordHasher;

    @Override
    public void run(ApplicationArguments args) {
        User seller = seedUsers();
        seedCategories();
        seedProductsAndFavorites(seller);
    }

    private User seedUsers() {
        User seller = userRepository.findByEmailIgnoreCase(SELLER_EMAIL)
                .orElseGet(this::createSeller);
        userRepository.findByEmailIgnoreCase(BUYER_EMAIL)
                .orElseGet(this::createBuyer);
        userRepository.findByEmailIgnoreCase(ADMIN_EMAIL)
                .orElseGet(this::createAdmin);
        return seller;
    }

    private User createSeller() {
        Instant now = Instant.now();
        User seller = User.builder()
                .name("Loja Exemplo")
                .email(SELLER_EMAIL)
                .passwordHash(passwordHasher.hash(DEFAULT_PASSWORD))
                .roles(List.of(User.Role.SELLER))
                .status(User.UserStatus.ACTIVE)
                .profile(User.Profile.builder()
                        .bio("Vendedor de demonstração para ambiente de desenvolvimento.")
                        .build())
                .createdAt(now)
                .updatedAt(now)
                .build();
        User saved = userRepository.save(seller);
        log.info("Seed: usuário vendedor criado ({})", SELLER_EMAIL);
        return saved;
    }

    private User createBuyer() {
        Instant now = Instant.now();
        User buyer = User.builder()
                .name("Comprador Exemplo")
                .email(BUYER_EMAIL)
                .passwordHash(passwordHasher.hash(DEFAULT_PASSWORD))
                .roles(List.of(User.Role.CONSUMER))
                .status(User.UserStatus.ACTIVE)
                .createdAt(now)
                .updatedAt(now)
                .build();
        User saved = userRepository.save(buyer);
        log.info("Seed: usuário comprador criado ({})", BUYER_EMAIL);
        return saved;
    }

    private User createAdmin() {
        Instant now = Instant.now();
        User admin = User.builder()
                .name("Administrador")
                .email(ADMIN_EMAIL)
                .passwordHash(passwordHasher.hash(DEFAULT_PASSWORD))
                .roles(List.of(User.Role.ADMIN))
                .status(User.UserStatus.ACTIVE)
                .createdAt(now)
                .updatedAt(now)
                .build();
        User saved = userRepository.save(admin);
        log.info("Seed: usuário administrador criado ({})", ADMIN_EMAIL);
        return saved;
    }

    private void seedCategories() {
        List<CategorySeed> seeds = List.of(
                new CategorySeed("Eletrônicos", "Dispositivos, acessórios e gadgets."),
                new CategorySeed("Livros", "Livros físicos e digitais de diversos gêneros."),
                new CategorySeed("Casa e Cozinha", "Itens para o dia a dia, decoração e utensílios."),
                new CategorySeed("Moda", "Roupas, calçados e acessórios."),
                new CategorySeed("Esporte e Lazer", "Equipamentos e artigos para atividades físicas.")
        );

        Instant now = Instant.now();
        int created = 0;
        for (CategorySeed seed : seeds) {
            String slug = slugify(seed.name());
            if (categoryRepository.existsBySlug(slug)) {
                continue;
            }
            categoryRepository.save(Category.builder()
                    .name(seed.name())
                    .slug(slug)
                    .description(seed.description())
                    .createdAt(now)
                    .updatedAt(now)
                    .build());
            created++;
        }
        if (created > 0) {
            log.info("Seed: {} categoria(s) criada(s)", created);
        }
    }

    private void seedProductsAndFavorites(User seller) {
        if (seller == null || seller.getId() == null) {
            log.warn("Seed: vendedor indisponível, produtos não serão criados.");
            return;
        }

        ProductFilter sellerFilter = new ProductFilter(null, null, seller.getId(), null, null, null);
        if (productRepository.findByFilter(sellerFilter, List.of(), 0, 1).totalElements() > 0) {
            log.info("Seed: produtos do vendedor já existentes, pulando criação.");
            return;
        }

        Instant now = Instant.now();
        List<Product> products = List.of(
                product(seller.getId(), "Fone Bluetooth Pro", "Fone sem fio com cancelamento de ruído e bateria de longa duração.",
                        new BigDecimal("249.90"), 25, "Eletrônicos", now),
                product(seller.getId(), "Teclado Mecânico RGB", "Teclado mecânico com switches táteis e iluminação personalizável.",
                        new BigDecimal("399.00"), 15, "Eletrônicos", now),
                product(seller.getId(), "Clean Architecture", "Livro sobre princípios e práticas de arquitetura de software.",
                        new BigDecimal("89.90"), 40, "Livros", now),
                product(seller.getId(), "Garrafa Térmica 1L", "Garrafa térmica em aço inox para bebidas quentes e frias.",
                        new BigDecimal("79.50"), 60, "Casa e Cozinha", now),
                product(seller.getId(), "Camiseta Básica", "Camiseta 100% algodão, confortável para o dia a dia.",
                        new BigDecimal("49.90"), 100, "Moda", now),
                product(seller.getId(), "Tapete de Yoga", "Tapete antiderrapante para exercícios e alongamentos.",
                        new BigDecimal("119.00"), 30, "Esporte e Lazer", now)
        );

        Product firstSaved = null;
        for (Product product : products) {
            Product saved = productRepository.save(product);
            if (firstSaved == null) {
                firstSaved = saved;
            }
        }
        log.info("Seed: {} produto(s) criado(s) para {}", products.size(), SELLER_EMAIL);

        seedFavorite(firstSaved);
    }

    private void seedFavorite(Product product) {
        if (product == null || product.getId() == null) {
            return;
        }
        User buyer = userRepository.findByEmailIgnoreCase(BUYER_EMAIL).orElse(null);
        if (buyer == null || buyer.getId() == null) {
            return;
        }
        if (favoriteRepository.existsByUserIdAndProductId(buyer.getId(), product.getId())) {
            return;
        }
        favoriteRepository.save(Favorite.builder()
                .userId(buyer.getId())
                .productId(product.getId())
                .createdAt(Instant.now())
                .build());
        log.info("Seed: favorito criado para {} no produto {}", BUYER_EMAIL, product.getName());
    }

    private static Product product(String sellerId, String name, String description, BigDecimal price,
                                   int stock, String category, Instant now) {
        return Product.builder()
                .sellerId(sellerId)
                .name(name)
                .description(description)
                .price(price)
                .stock(stock)
                .images(List.of(PRODUCT_PLACEHOLDER))
                .category(category)
                .status(Product.ProductStatus.ACTIVE)
                .createdAt(now)
                .updatedAt(now)
                .build();
    }

    private static String slugify(String value) {
        String withoutAccents = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return withoutAccents.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
    }

    private record CategorySeed(String name, String description) {
    }
}
