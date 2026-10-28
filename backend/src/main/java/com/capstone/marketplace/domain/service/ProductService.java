package com.capstone.marketplace.domain.service;

import com.capstone.marketplace.infrastructure.web.dto.common.PageResponse;
import com.capstone.marketplace.infrastructure.web.dto.product.*;
import org.springframework.stereotype.Service;

/**
 * Serviço de Produtos – Esqueleto inicial para desenvolvimento das regras de negócio.
 */
@Service
public class ProductService {

    public PageResponse<ProductDetailResponse> listProducts(String search, String sellerId, int page, int size, String sortParam) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ProductDetailResponse getProductById(String productId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ProductCreateResponse createProduct(String sellerId, ProductCreateRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ProductCreateResponse updateProduct(String productId, String sellerId, ProductUpdateRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ProductCreateResponse patchProduct(String productId, String sellerId, ProductPatchRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }
}
