package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.SortCriteria;
import com.capstone.marketplace.application.dto.product.SortField;
import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.ProductRepository;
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
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    private ProductService service;

    @BeforeEach
    void setUp() {
        service = new ProductService(productRepository, userRepository);
    }

    @Test
    @DisplayName("listProducts: repassa filter e sort corretos ao repositório")
    void listProducts_passesFilterAndSortToRepository() {
        ProductFilter filter = new ProductFilter("boot", "shoes", null, null, null);
        List<SortCriteria> sort = List.of(new SortCriteria(SortField.PRICE, false));
        ProductSearchQuery query = new ProductSearchQuery(filter, sort, 0, 10);

        PageResult<Product> emptyPage = new PageResult<>(List.of(), 0, 10, 1, 0L);
        when(productRepository.findByFilter(filter, sort, 0, 10)).thenReturn(emptyPage);
        when(userRepository.findAllByIds(any())).thenReturn(List.of());

        service.listProducts(query);

        verify(productRepository).findByFilter(eq(filter), eq(sort), eq(0), eq(10));
    }

    @Test
    @DisplayName("listProducts: minPrice > maxPrice lança InvalidQueryParameterException com parameter correto")
    void listProducts_minPriceGreaterThanMaxPrice_throwsException() {
        ProductFilter filter = new ProductFilter(null, null, null,
                new BigDecimal("500"), new BigDecimal("100"));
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

        ProductFilter filter = new ProductFilter(null, null, null, null, null);
        ProductSearchQuery query = new ProductSearchQuery(filter, List.of(new SortCriteria(SortField.CREATED_AT, true)), 0, 10);

        when(productRepository.findByFilter(any(), any(), anyInt(), anyInt())).thenReturn(page);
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
                new ProductFilter(null, null, null, null, null),
                List.of(new SortCriteria(SortField.CREATED_AT, true)), 0, 10);

        when(productRepository.findByFilter(any(), any(), anyInt(), anyInt())).thenReturn(page);
        when(userRepository.findAllByIds(any())).thenReturn(List.of());

        PageResult<com.capstone.marketplace.application.dto.product.ProductDetailResult> result = service.listProducts(query);

        assertThat(result.content().get(0).seller().name()).isEmpty();
    }

    @Test
    @DisplayName("listProducts: minPrice == maxPrice é válido")
    void listProducts_minPriceEqualsMaxPrice_valid() {
        ProductFilter filter = new ProductFilter(null, null, null, new BigDecimal("100"), new BigDecimal("100"));
        ProductSearchQuery query = new ProductSearchQuery(filter, List.of(new SortCriteria(SortField.PRICE, false)), 0, 10);

        when(productRepository.findByFilter(any(), any(), anyInt(), anyInt())).thenReturn(new PageResult<>(List.of(), 0, 10, 1, 0L));
        when(userRepository.findAllByIds(any())).thenReturn(List.of());

        service.listProducts(query); // não deve lançar exceção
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
