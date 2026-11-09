package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.CreateProductCommand;
import com.capstone.marketplace.application.dto.product.PatchProductCommand;
import com.capstone.marketplace.application.dto.product.ProductDetailResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.ProductResult;
import com.capstone.marketplace.application.dto.product.ProductSearchQuery;
import com.capstone.marketplace.application.dto.product.SellerSummary;
import com.capstone.marketplace.application.dto.product.UpdateProductCommand;
import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.model.User;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.repository.UserRepository;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

public class ProductService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ProductService(ProductRepository productRepository, UserRepository userRepository) {
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public PageResult<ProductDetailResult> listProducts(ProductSearchQuery query) {
        ProductFilter filter = query.filter();

        if (filter.minPrice() != null && filter.maxPrice() != null
                && filter.minPrice().compareTo(filter.maxPrice()) > 0) {
            throw new InvalidQueryParameterException(
                    "filter[minPrice]", "minPrice cannot be greater than maxPrice");
        }

        PageResult<Product> page = productRepository.findByFilter(
                filter, query.sort(), query.page(), query.size());

        Set<String> sellerIds = page.content().stream()
                .map(Product::getSellerId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<String, String> sellerNames = userRepository.findAllByIds(sellerIds).stream()
                .collect(Collectors.toMap(User::getId, User::getName));

        List<ProductDetailResult> results = page.content().stream()
                .map(p -> toDetailResult(p, sellerNames))
                .toList();

        return new PageResult<>(results, page.currentPage(), page.pageSize(),
                page.totalPages(), page.totalElements());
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

    private ProductDetailResult toDetailResult(Product p, Map<String, String> sellerNames) {
        return new ProductDetailResult(
                p.getId(),
                p.getName(),
                p.getDescription(),
                p.getPrice(),
                p.getStock(),
                p.getStatus() == Product.ProductStatus.ACTIVE,
                p.getImages(),
                p.getCategory(),
                p.getCreatedAt(),
                new SellerSummary(p.getSellerId(), sellerNames.getOrDefault(p.getSellerId(), "")));
    }
}
