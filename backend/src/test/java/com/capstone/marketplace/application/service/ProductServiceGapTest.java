package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;
import com.capstone.marketplace.application.dto.review.ReviewStats;
import com.capstone.marketplace.application.port.ImageStoragePort;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.ReviewRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayInputStream;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceGapTest {

    @Mock
    private ProductRepository productRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ReviewRepository reviewRepository;
    @Mock
    private ImageStoragePort imageStoragePort;

    private final Clock clock = Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC);

    @Test
    void listProducts_coversMinPriceGreaterThanMaxPriceAndMinRatingAndStats() {
        ProductService service = new ProductService(
                productRepository, userRepository, reviewRepository, imageStoragePort, clock);

        ProductSearchQuery badPrice = new ProductSearchQuery(
                new ProductFilter(null, null, null, BigDecimal.TEN, BigDecimal.ONE, null), List.of(), 0, 10);
        assertThrows(InvalidQueryParameterException.class, () -> service.listProducts(badPrice));

        when(reviewRepository.findProductIdsWithMinRating(4)).thenReturn(Set.of("p1"));
        Product p = Product.builder().id("p1").sellerId("s1").name("P").price(BigDecimal.TEN)
                .stock(1).status(Product.ProductStatus.ACTIVE).build();
        when(productRepository.findByFilter(any(), any(), any(), anyInt(), anyInt()))
                .thenReturn(new PageResult<>(List.of(p), 0, 10, 1, 1));
        when(userRepository.findAllByIds(Set.of("s1")))
                .thenReturn(List.of(User.builder().id("s1").name("Loja").build()));
        when(reviewRepository.findStatsByProductIds(List.of("p1")))
                .thenReturn(Map.of("p1", new ReviewStats(4.56, 3)));

        PageResult<ProductDetailResult> result = service.listProducts(new ProductSearchQuery(
                new ProductFilter(null, null, null, BigDecimal.ONE, BigDecimal.TEN, 4), List.of(), 0, 10));
        assertEquals(4.6, result.content().get(0).ratingAverage());

        // Also cover null average in ReviewStats
        when(reviewRepository.findStatsByProductIds(List.of("p1")))
                .thenReturn(Map.of("p1", new ReviewStats(null, 0)));
        PageResult<ProductDetailResult> nullAvg = service.listProducts(new ProductSearchQuery(
                new ProductFilter(null, null, null, null, null, null), List.of(), 0, 10));
        assertNull(nullAvg.content().get(0).ratingAverage());
    }

    @Test
    void getProductById_coversNullSellerAndReviewRepo() {
        ProductService withReviews = new ProductService(
                productRepository, userRepository, reviewRepository, imageStoragePort, clock);
        Product p = Product.builder().id("p1").sellerId(null).name("P").price(BigDecimal.TEN)
                .stock(1).status(Product.ProductStatus.ACTIVE).build();
        when(productRepository.findByIdAndStatus("p1", Product.ProductStatus.ACTIVE)).thenReturn(Optional.of(p));
        when(reviewRepository.findStatsByProductIds(List.of("p1"))).thenReturn(Map.of());

        ProductDetailResult res = withReviews.getProductById("p1");
        assertEquals("", res.seller().name());

        ProductService noReviews = new ProductService(productRepository, userRepository, clock);
        assertEquals(0, noReviews.getProductById("p1").ratingCount());
    }

    @Test
    void updateAndPatchAndImages_coverAllRemainingBranches() {
        ProductService service = new ProductService(
                productRepository, userRepository, reviewRepository, imageStoragePort, clock);

        Product p = Product.builder().id("p1").sellerId("s1").name("Old").description("D")
                .price(BigDecimal.TEN).stock(5).images(null).status(Product.ProductStatus.ACTIVE).build();
        when(productRepository.findById("p1")).thenReturn(Optional.of(p));
        when(productRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        assertThrows(ForbiddenException.class,
                () -> service.updateProduct("p1", null, new UpdateProductCommand("N", "D", BigDecimal.ONE, 1, false)));
        assertThrows(ForbiddenException.class,
                () -> service.updateProduct("p1", "other", new UpdateProductCommand("N", "D", BigDecimal.ONE, 1, false)));
        assertThrows(BadRequestException.class,
                () -> service.updateProduct("p1", "s1", new UpdateProductCommand(" ", "D", BigDecimal.ONE, 1, false)));

        var updated = service.updateProduct("p1", "s1", new UpdateProductCommand("New", "D2", BigDecimal.ONE, 2, false));
        assertFalse(updated.active());

        // Patch with all nulls and all non-nulls
        service.patchProduct("p1", "s1", new PatchProductCommand(null, null, null, null, null));
        service.patchProduct("p1", "s1", new PatchProductCommand("N2", "D3", BigDecimal.TEN, 9, true));

        // Upload images error cases
        assertThrows(BadRequestException.class, () -> service.uploadProductImages("p1", "s1", null));
        assertThrows(BadRequestException.class, () -> service.uploadProductImages("p1", "s1", List.of()));

        // Delete images edge cases
        assertThrows(BadRequestException.class, () -> service.deleteProductImage("p1", "s1", null));
        assertThrows(BadRequestException.class, () -> service.deleteProductImage("p1", "s1", "  "));
        assertThrows(ResourceNotFoundException.class, () -> service.deleteProductImage("p1", "s1", "missing"));

        p.setImages(List.of("http://cdn/img1.png", "http://ext/img2.png"));
        when(imageStoragePort.extractObjectKey("http://cdn/img1.png")).thenReturn("products/p1/img1.png");
        when(imageStoragePort.extractObjectKey("http://ext/img2.png")).thenReturn(null);
        service.deleteProductImage("p1", "s1", "http://cdn/img1.png");
        verify(imageStoragePort).delete("products/p1/img1.png");
        service.deleteProductImage("p1", "s1", "http://ext/img2.png");

        ProductService noStorage = new ProductService(productRepository, userRepository);
        p.setImages(List.of("http://cdn/img3.png"));
        noStorage.deleteProductImage("p1", "s1", "http://cdn/img3.png");

        ProductService withStorage = new ProductService(productRepository, userRepository, imageStoragePort);
        p.setImages(null);
        when(imageStoragePort.upload(anyString(), any(), any(Long.class), anyString())).thenReturn("url");
        withStorage.uploadProductImages("p1", "s1", List.of(
                new ImageUploadCommand("a.png", "image/png", 10L, new ByteArrayInputStream(new byte[]{1}))));

        when(productRepository.findById("missing")).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class,
                () -> service.patchProduct("missing", "s1", new PatchProductCommand(null, null, null, null, null)));
    }
}
