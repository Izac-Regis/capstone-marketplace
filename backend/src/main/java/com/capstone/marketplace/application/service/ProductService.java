package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.CreateProductCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;

public class ProductService {

    public PageResult<ProductDetailResult> listProducts(ProductSearchQuery query) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ProductDetailResult getProductById(String productId) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ProductResult createProduct(String sellerId, CreateProductCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ProductResult updateProduct(String productId, String sellerId, UpdateProductCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public ProductResult patchProduct(String productId, String sellerId, PatchProductCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }
}
