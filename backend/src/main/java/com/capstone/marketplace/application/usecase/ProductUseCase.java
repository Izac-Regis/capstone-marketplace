package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.CreateProductCommand;
import com.capstone.marketplace.application.dto.product.ImageUploadCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductImagesResult;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;
import com.capstone.marketplace.application.service.ProductService;

import java.util.List;

public class ProductUseCase {

    private final ProductService productService;

    public ProductUseCase(ProductService productService) {
        this.productService = productService;
    }

    public PageResult<ProductDetailResult> listProducts(ProductSearchQuery query) {
        return productService.listProducts(query);
    }

    public ProductDetailResult getProductById(String productId) {
        return productService.getProductById(productId);
    }

    public ProductResult createProduct(String sellerId, CreateProductCommand command) {
        return productService.createProduct(sellerId, command);
    }

    public ProductResult updateProduct(String productId, String sellerId, UpdateProductCommand command) {
        return productService.updateProduct(productId, sellerId, command);
    }

    public ProductResult patchProduct(String productId, String sellerId, PatchProductCommand command) {
        return productService.patchProduct(productId, sellerId, command);
    }

    public ProductImagesResult uploadProductImages(String productId, String sellerId, List<ImageUploadCommand> files) {
        return productService.uploadProductImages(productId, sellerId, files);
    }

    public ProductImagesResult deleteProductImage(String productId, String sellerId, String imageUrl) {
        return productService.deleteProductImage(productId, sellerId, imageUrl);
    }
}
