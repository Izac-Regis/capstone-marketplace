package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.repository.OrderRepository;
import com.capstone.marketplace.domain.model.Order;
import com.capstone.marketplace.infrastructure.persistence.document.OrderDocument;
import com.capstone.marketplace.infrastructure.persistence.mapper.OrderPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.OrderMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
@RequiredArgsConstructor
public class OrderRepositoryImpl implements OrderRepository {

    private final OrderMongoRepository repository;
    private final OrderPersistenceMapper mapper;

    @Override
    public Optional<Order> findById(String id) {
        return repository.findById(id).map(mapper::toDomain);
    }

    @Override
    public Optional<Order> findByIdAndBuyerId(String id, String buyerId) {
        return repository.findByIdAndBuyerId(id, buyerId).map(mapper::toDomain);
    }

    @Override
    public PageResult<Order> findByBuyerId(String buyerId, PageQuery pageQuery) {
        Page<OrderDocument> page = repository.findByBuyerId(buyerId, PaginationSupport.toPageRequest(pageQuery));
        return PaginationSupport.toPageResult(page.map(mapper::toDomain));
    }

    @Override
    public PageResult<Order> findByIdIn(List<String> ids, PageQuery pageQuery) {
        if (ids == null || ids.isEmpty()) {
            return new PageResult<>(List.of(), pageQuery.page(), pageQuery.size(), 0, 0);
        }
        Page<OrderDocument> page = repository.findByIdIn(ids, PaginationSupport.toPageRequest(pageQuery));
        return PaginationSupport.toPageResult(page.map(mapper::toDomain));
    }

    @Override
    public List<Order> findByBuyerIdAndStatus(String buyerId, Order.OrderStatus status) {
        return repository.findByBuyerIdAndStatus(buyerId, status).stream().map(mapper::toDomain).toList();
    }

    @Override
    public Order save(Order order) {
        return mapper.toDomain(repository.save(mapper.toDocument(order)));
    }
}
