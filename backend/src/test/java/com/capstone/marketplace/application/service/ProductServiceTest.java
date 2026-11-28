package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.CreateProductCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.SortCriteria;
import com.capstone.marketplace.application.dto.product.SortField;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;
import com.capstone.marketplace.application.dto.review.ReviewStats;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.ReviewRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ReviewRepository reviewRepository;

    private ProductService service;

    @BeforeEach
    void setUp() {
        service = new ProductService(productRepository, userRepository, reviewRepository, null,
                java.time.Clock.systemUTC());
        lenient().when(reviewRepository.findStatsByProductIds(any())).thenReturn(java.util.Map.of());
    }

    @Test
    @DisplayName("listProducts: repassa filter e sort corretos ao repositório")
    void listProducts_passesFilterAndSortToRepository() {
        ProductFilter filter = new ProductFilter("boot", "shoes", null, null, null, null);
        List<SortCriteria> sort = List.of(new SortCriteria(SortField.PRICE, false));
        ProductSearchQuery query = new ProductSearchQuery(filter, sort, 0, 10);

        PageResult<Product> emptyPage = new PageResult<>(List.of(), 0, 10, 1, 0L);
        when(productRepository.findByFilter(filter, null, sort, 0, 10)).thenReturn(emptyPage);
        when(userRepository.findAllByIds(any())).thenReturn(List.of());

        service.listProducts(query);

        verify(productRepository).findByFilter(eq(filter), eq(null), eq(sort), eq(0), eq(10));
    }

    @Test
    @DisplayName("listProducts: minPrice > maxPrice lança InvalidQueryParameterException com parameter correto")
    void listProducts_minPriceGreaterThanMaxPrice_throwsException() {
        ProductFilter filter = new ProductFilter(null, null, null,
                new BigDecimal("500"), new BigDecimal("100"), null);
        ProductSearchQuery query = new ProductSearchQuery(filter,
                List.of(new SortCriteria(SortField.CREATED_AT, true)), 0, 10);

        assertThatThrownBy(() -> service.listProducts(query))
                .isInstanceOf(InvalidQueryParameterException.class)
                .satisfies(ex -> assertThat(((InvalidQueryParameterException) ex).getParameter())
                        .isEqualTo("filter[minPrice]"));
    }

    @Test
    @DisplayName("listProducts: busca vendedores em lote com findAllByIds")
    void listProducts_fetchesSellersInBatch() {
        Product p1 = buildProduct("p1", "seller-1");
        Product p2 = buildProduct("p2", "seller-2");
        PageResult<Product> page = new PageResult<>(List.of(p1, p2), 0, 10, 1, 2L);

        ProductFilter filter = new ProductFilter(null, null, null, null, null, null);
        ProductSearchQuery query = new ProductSearchQuery(filter, List.of(new SortCriteria(SortField.CREATED_AT, true)), 0, 10);

        when(productRepository.findByFilter(any(), any(), any(), anyInt(), anyInt())).thenReturn(page);
        when(userRepository.findAllByIds(Set.of("seller-1", "seller-2"))).thenReturn(List.of(buildUser("seller-1", "Alice"), buildUser("seller-2", "Bob")));

        PageResult<com.capstone.marketplace.application.dto.product.ProductDetailResult> result = service.listProducts(query);

        assertThat(result.content()).hasSize(2);
        assertThat(result.content().get(0).seller().name()).isEqualTo("Alice");
        assertThat(result.content().get(1).seller().name()).isEqualTo("Bob");
        verify(userRepository).findAllByIds(Set.of("seller-1", "seller-2"));
    }

    @Test
    @DisplayName("listProducts: seller não encontrado usa nome vazio")
    void listProducts_sellerNotFound_usesEmptyName() {
        Product product = buildProduct("p1", "unknown-seller");
        PageResult<Product> page = new PageResult<>(List.of(product), 0, 10, 1, 1L);

        ProductSearchQuery query = new ProductSearchQuery(
                new ProductFilter(null, null, null, null, null, null),
                List.of(new SortCriteria(SortField.CREATED_AT, true)), 0, 10);

        when(productRepository.findByFilter(any(), any(), any(), anyInt(), anyInt())).thenReturn(page);
        when(userRepository.findAllByIds(any())).thenReturn(List.of());

        PageResult<com.capstone.marketplace.application.dto.product.ProductDetailResult> result = service.listProducts(query);

        assertThat(result.content().get(0).seller().name()).isEmpty();
    }

    @Test
    @DisplayName("listProducts: minPrice == maxPrice é válido")
    void listProducts_minPriceEqualsMaxPrice_valid() {
        ProductFilter filter = new ProductFilter(null, null, null, new BigDecimal("100"), new BigDecimal("100"), null);
        ProductSearchQuery query = new ProductSearchQuery(filter, List.of(new SortCriteria(SortField.PRICE, false)), 0, 10);

        when(productRepository.findByFilter(any(), any(), any(), anyInt(), anyInt())).thenReturn(new PageResult<>(List.of(), 0, 10, 1, 0L));
        when(userRepository.findAllByIds(any())).thenReturn(List.of());

        service.listProducts(query); // não deve lançar exceção
    }

    @Test
    @DisplayName("listProducts: filtra por nota mínima e inclui média/contagem de avaliações")
    void listProducts_minRating_appliesReviewFilterAndStats() {
        Product product = buildProduct("p1", "seller-1");
        ProductFilter filter = new ProductFilter(null, null, null, null, null, 4);
        List<SortCriteria> sort = List.of(new SortCriteria(SortField.CREATED_AT, true));
        ProductSearchQuery query = new ProductSearchQuery(filter, sort, 0, 10);

        when(reviewRepository.findProductIdsWithMinRating(4)).thenReturn(Set.of("p1"));
        when(productRepository.findByFilter(filter, Set.of("p1"), sort, 0, 10))
                .thenReturn(new PageResult<>(List.of(product), 0, 10, 1, 1L));
        when(userRepository.findAllByIds(Set.of("seller-1")))
                .thenReturn(List.of(buildUser("seller-1", "Alice")));
        when(reviewRepository.findStatsByProductIds(List.of("p1")))
                .thenReturn(java.util.Map.of("p1", new ReviewStats(4.44D, 3)));

        var result = service.listProducts(query);

        assertThat(result.content()).hasSize(1);
        assertThat(result.content().get(0).ratingAverage()).isEqualTo(4.4D);
        assertThat(result.content().get(0).ratingCount()).isEqualTo(3);
        verify(productRepository).findByFilter(filter, Set.of("p1"), sort, 0, 10);
    }

    @Test
    @DisplayName("createProduct: associa sellerId do token e salva como ACTIVE")
    void createProduct_savesActiveProductOwnedBySeller() {
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId("prod-1");
            return p;
        });

        ProductResult result = service.createProduct("seller-1",
                new CreateProductCommand("  Teclado RGB  ", "ABNT2", new BigDecimal("250.00"), 10));

        assertThat(result.id()).isEqualTo("prod-1");
        assertThat(result.name()).isEqualTo("Teclado RGB");
        assertThat(result.sellerId()).isEqualTo("seller-1");
        assertThat(result.active()).isTrue();
    }

    @Test
    @DisplayName("updateProduct: permite edição pelo vendedor dono")
    void updateProduct_byOwner_updatesFields() {
        Product existing = buildProduct("prod-1", "seller-1");
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(existing));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        ProductResult result = service.updateProduct("prod-1", "seller-1",
                new UpdateProductCommand("Teclado V2", "Novo", new BigDecimal("299.90"), 5, true));

        assertThat(result.name()).isEqualTo("Teclado V2");
        assertThat(result.price()).isEqualByComparingTo("299.90");
    }

    @Test
    @DisplayName("updateProduct: lança ForbiddenException quando outro vendedor tenta editar")
    void updateProduct_byDifferentSeller_throwsForbidden() {
        Product existing = buildProduct("prod-1", "seller-1");
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(existing));

        assertThatThrownBy(() -> service.updateProduct("prod-1", "seller-2",
                new UpdateProductCommand("Hack", "Desc", new BigDecimal("10.00"), 1, true)))
                .isInstanceOf(ForbiddenException.class)
                .satisfies(ex -> assertThat(((ForbiddenException) ex).getCode())
                        .isEqualTo("PRODUCT_OWNERSHIP_REQUIRED"));

        verify(productRepository, never()).save(any());
    }

    @Test
    @DisplayName("patchProduct: lança ForbiddenException quando outro vendedor tenta alterar parcialmente")
    void patchProduct_byDifferentSeller_throwsForbidden() {
        Product existing = buildProduct("prod-1", "seller-1");
        when(productRepository.findById("prod-1")).thenReturn(Optional.of(existing));

        assertThatThrownBy(() -> service.patchProduct("prod-1", "seller-2",
                new PatchProductCommand(null, null, null, null, false)))
                .isInstanceOf(ForbiddenException.class)
                .satisfies(ex -> assertThat(((ForbiddenException) ex).getCode())
                        .isEqualTo("PRODUCT_OWNERSHIP_REQUIRED"));

        verify(productRepository, never()).save(any());
    }

    @Test
    @DisplayName("getProductById: retorna detalhe do produto ativo com vendedor")
    void getProductById_activeProduct_returnsDetail() {
        Product product = buildProduct("prod-1", "seller-1");
        when(productRepository.findByIdAndStatus("prod-1", Product.ProductStatus.ACTIVE))
                .thenReturn(Optional.of(product));
        when(userRepository.findById("seller-1"))
                .thenReturn(Optional.of(buildUser("seller-1", "Loja Oficial")));

        var result = service.getProductById("prod-1");

        assertThat(result).isNotNull();
        assertThat(result.id()).isEqualTo("prod-1");
        assertThat(result.name()).isEqualTo("Product prod-1");
        assertThat(result.active()).isTrue();
        assertThat(result.seller()).isNotNull();
        assertThat(result.seller().id()).isEqualTo("seller-1");
        assertThat(result.seller().name()).isEqualTo("Loja Oficial");
    }

    @Test
    @DisplayName("getProductById: lança ResourceNotFoundException quando produto não existe ou está inativo")
    void getProductById_notFound_throwsException() {
        when(productRepository.findByIdAndStatus("missing", Product.ProductStatus.ACTIVE))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.getProductById("missing"))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    private Product buildProduct(String id, String sellerId) {
        return Product.builder()
                .id(id)
                .sellerId(sellerId)
                .name("Product " + id)
                .price(new BigDecimal("99.99"))
                .stock(5)
                .status(Product.ProductStatus.ACTIVE)
                .createdAt(Instant.now())
                .build();
    }

    private User buildUser(String id, String name) {
        return User.builder().id(id).name(name).build();
    }
}
