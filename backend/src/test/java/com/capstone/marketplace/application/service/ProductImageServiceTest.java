package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.product.ProductImagesResult;
import com.capstone.marketplace.application.port.ImageStoragePort;
import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayInputStream;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductImageServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ImageStoragePort imageStoragePort;

    private ProductService service;

    @BeforeEach
    void setUp() {
        service = new ProductService(productRepository, userRepository, imageStoragePort);
    }

    @Test
    @DisplayName("uploadProductImages: envia imagens válidas e salva URLs no produto")
    void uploadProductImages_uploadsAndSavesUrls() {
        Product product = buildProduct("p1", "seller-1", List.of("http://localhost:9000/marketplace-images/old.png"));
        when(productRepository.findById("p1")).thenReturn(Optional.of(product));
        when(imageStoragePort.upload(anyString(), any(), anyLong(), eq("image/png")))
                .thenReturn("http://localhost:9000/marketplace-images/products/p1/new.png");
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        ImageUploadCommand file = new ImageUploadCommand(
                "foto.png", "image/png", 1024L, new ByteArrayInputStream(new byte[]{1, 2, 3}));

        ProductImagesResult result = service.uploadProductImages("p1", "seller-1", List.of(file));

        assertThat(result.productId()).isEqualTo("p1");
        assertThat(result.images()).containsExactly(
                "http://localhost:9000/marketplace-images/old.png",
                "http://localhost:9000/marketplace-images/products/p1/new.png");
        verify(productRepository).save(product);
    }

    @Test
    @DisplayName("uploadProductImages: rejeita vendedor que não é dono do produto")
    void uploadProductImages_nonOwner_throwsForbidden() {
        Product product = buildProduct("p1", "seller-1", List.of());
        when(productRepository.findById("p1")).thenReturn(Optional.of(product));

        ImageUploadCommand file = new ImageUploadCommand(
                "foto.png", "image/png", 100L, new ByteArrayInputStream(new byte[]{1}));

        assertThatThrownBy(() -> service.uploadProductImages("p1", "other-seller", List.of(file)))
                .isInstanceOf(ForbiddenException.class);
        verify(imageStoragePort, never()).upload(anyString(), any(), anyLong(), anyString());
    }

    @Test
    @DisplayName("uploadProductImages: rejeita tipo de arquivo não permitido")
    void uploadProductImages_invalidType_throwsBadRequest() {
        Product product = buildProduct("p1", "seller-1", List.of());
        when(productRepository.findById("p1")).thenReturn(Optional.of(product));

        ImageUploadCommand file = new ImageUploadCommand(
                "doc.pdf", "application/pdf", 100L, new ByteArrayInputStream(new byte[]{1}));

        assertThatThrownBy(() -> service.uploadProductImages("p1", "seller-1", List.of(file)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("JPEG, PNG ou WebP");
        verify(imageStoragePort, never()).upload(anyString(), any(), anyLong(), anyString());
    }

    @Test
    @DisplayName("uploadProductImages: rejeita arquivo acima de 5 MB")
    void uploadProductImages_tooLarge_throwsBadRequest() {
        Product product = buildProduct("p1", "seller-1", List.of());
        when(productRepository.findById("p1")).thenReturn(Optional.of(product));

        ImageUploadCommand file = new ImageUploadCommand(
                "big.jpg", "image/jpeg", ProductService.MAX_IMAGE_SIZE_BYTES + 1,
                new ByteArrayInputStream(new byte[]{1}));

        assertThatThrownBy(() -> service.uploadProductImages("p1", "seller-1", List.of(file)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("5 MB");
    }

    @Test
    @DisplayName("uploadProductImages: rejeita quando excede o limite de 10 imagens")
    void uploadProductImages_exceedsMaxCount_throwsBadRequest() {
        List<String> existing = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            existing.add("http://localhost:9000/marketplace-images/" + i + ".png");
        }
        Product product = buildProduct("p1", "seller-1", existing);
        when(productRepository.findById("p1")).thenReturn(Optional.of(product));

        ImageUploadCommand file = new ImageUploadCommand(
                "extra.png", "image/png", 100L, new ByteArrayInputStream(new byte[]{1}));

        assertThatThrownBy(() -> service.uploadProductImages("p1", "seller-1", List.of(file)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("10");
    }

    @Test
    @DisplayName("deleteProductImage: remove URL do produto e apaga objeto no storage")
    void deleteProductImage_removesUrlAndDeletesFromStorage() {
        String url = "http://localhost:9000/marketplace-images/products/p1/img.png";
        Product product = buildProduct("p1", "seller-1", List.of(url));
        when(productRepository.findById("p1")).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));
        when(imageStoragePort.extractObjectKey(url)).thenReturn("products/p1/img.png");

        ProductImagesResult result = service.deleteProductImage("p1", "seller-1", url);

        assertThat(result.images()).isEmpty();
        verify(imageStoragePort).delete("products/p1/img.png");
        verify(productRepository).save(product);
    }

    @Test
    @DisplayName("deleteProductImage: lança ResourceNotFoundException quando imagem não está no produto")
    void deleteProductImage_notFound_throwsResourceNotFound() {
        Product product = buildProduct("p1", "seller-1", List.of());
        when(productRepository.findById("p1")).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> service.deleteProductImage("p1", "seller-1", "http://x/a.png"))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    private static Product buildProduct(String id, String sellerId, List<String> images) {
        return Product.builder()
                .id(id)
                .sellerId(sellerId)
                .name("Produto Teste")
                .price(new BigDecimal("99.90"))
                .stock(5)
                .images(new ArrayList<>(images))
                .status(Product.ProductStatus.ACTIVE)
                .build();
    }
}
