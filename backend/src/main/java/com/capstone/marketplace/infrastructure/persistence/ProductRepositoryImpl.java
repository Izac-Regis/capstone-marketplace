package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.product.ProductFilter;
import com.capstone.marketplace.application.dto.product.SortCriteria;
import com.capstone.marketplace.domain.model.Product;
import com.capstone.marketplace.domain.repository.ProductRepository;
import com.capstone.marketplace.infrastructure.persistence.document.ProductDocument;
import com.capstone.marketplace.infrastructure.persistence.mapper.ProductPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.ProductMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

@Repository
@RequiredArgsConstructor
public class ProductRepositoryImpl implements ProductRepository {

    private final ProductMongoRepository repository;
    private final ProductPersistenceMapper mapper;
    private final MongoTemplate mongoTemplate;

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
    public PageResult<Product> findByFilter(ProductFilter filter, List<SortCriteria> sort, int page, int size) {
        return findByFilter(filter, null, sort, page, size);
    }

    @Override
    public PageResult<Product> findByFilter(ProductFilter filter, Set<String> productIds,
                                           List<SortCriteria> sort, int page, int size) {
        if (productIds != null && productIds.isEmpty()) {
            return new PageResult<>(List.of(), page, size, 1, 0L);
        }

        List<Criteria> criteriaList = new ArrayList<>();
        criteriaList.add(Criteria.where("status").is(Product.ProductStatus.ACTIVE));
        criteriaList.add(Criteria.where("stock").gt(0));

        if (filter.name() != null && !filter.name().isBlank()) {
            criteriaList.add(Criteria.where("name").regex(Pattern.quote(filter.name()), "i"));
        }
        if (filter.category() != null && !filter.category().isBlank()) {
            criteriaList.add(Criteria.where("category").is(filter.category()));
        }
        if (filter.sellerId() != null && !filter.sellerId().isBlank()) {
            criteriaList.add(Criteria.where("sellerId").is(filter.sellerId()));
        }
        if (filter.minPrice() != null || filter.maxPrice() != null) {
            Criteria price = Criteria.where("price");
            if (filter.minPrice() != null) {
                price = price.gte(filter.minPrice());
            }
            if (filter.maxPrice() != null) {
                price = price.lte(filter.maxPrice());
            }
            criteriaList.add(price);
        }

        if (productIds != null) {
            criteriaList.add(Criteria.where("_id").in(productIds));
        }

        Criteria combined = new Criteria().andOperator(criteriaList.toArray(new Criteria[0]));
        long total = mongoTemplate.count(new Query(combined), ProductDocument.class);

        Sort mongoSort = buildSort(sort);
        Query dataQuery = new Query(combined).with(mongoSort).skip((long) page * size).limit(size);
        List<ProductDocument> docs = mongoTemplate.find(dataQuery, ProductDocument.class);

        int totalPages = total == 0 ? 1 : (int) Math.ceil((double) total / size);
        return new PageResult<>(docs.stream().map(mapper::toDomain).toList(), page, size, totalPages, total);
    }

    @Override
    public Product save(Product product) {
        return mapper.toDomain(repository.save(mapper.toDocument(product)));
    }

    @Override
    public boolean decrementStockIfAvailable(String productId, int quantity, Instant updatedAt) {
        Query query = new Query(Criteria.where("_id").is(productId)
                .and("status").is(Product.ProductStatus.ACTIVE)
                .and("stock").gte(quantity));
        Update update = new Update()
                .inc("stock", -quantity)
                .set("updatedAt", updatedAt);
        return mongoTemplate.updateFirst(query, update, ProductDocument.class).getModifiedCount() == 1;
    }

    private Sort buildSort(List<SortCriteria> sort) {
        if (sort == null || sort.isEmpty()) {
            return Sort.by(Sort.Direction.DESC, "createdAt");
        }
        List<Sort.Order> orders = sort.stream()
                .map(sc -> new Sort.Order(
                        sc.descending() ? Sort.Direction.DESC : Sort.Direction.ASC,
                        sc.field().getMongoField()))
                .toList();
        return Sort.by(orders);
    }
}
