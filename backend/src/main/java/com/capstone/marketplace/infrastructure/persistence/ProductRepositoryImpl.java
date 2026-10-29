package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.infrastructure.persistence.document.ProductDocument;
import com.capstone.marketplace.infrastructure.persistence.mapper.ProductPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.ProductMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class ProductRepositoryImpl implements ProductRepository {

    private final ProductMongoRepository repository;
    private final ProductPersistenceMapper mapper;

    @Override
    public Optional<Product> findById(String id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<Product> findByIdAndStatus(String id, Product.ProductStatus status) {
        return repository.findByIdAndStatus(id, status).map(mapper::toDomain);
    }

    @Override
    public PageResult<Product> findBySellerId(String sellerId, PageQuery pageQuery) {
        Page<ProductDocument> page = repository.findBySellerId(sellerId, PaginationSupport.toPageRequest(pageQuery));
        return PaginationSupport.toPageResult(page.map(mapper::toDomain));
    }

    @Override
    public PageResult<Product> searchActive(String search, String sellerId, PageQuery pageQuery) {
        PageRequest pageable = PaginationSupport.toPageRequest(pageQuery);
        String regex = search == null ? "" : search;

        Page<ProductDocument> page;
        if (sellerId != null && !sellerId.isBlank()) {
            page = repository.findActiveProductsBySellerAndSearch(sellerId, regex, pageable);
        } else {
            page = repository.findActiveProductsWithSearch(regex, pageable);
        }

        return PaginationSupport.toPageResult(page.map(mapper::toDomain));
    }

    @Override
    public Product save(Product product) {
        return mapper.toDomain(repository.save(mapper.toDocument(product)));
    }
}
