package com.capstone.marketplace.infrastructure.persistence;

import com.capstone.marketplace.domain.repository.OrderItemRepository;
import com.capstone.marketplace.domain.model.OrderItem;
import com.capstone.marketplace.infrastructure.persistence.mapper.OrderItemPersistenceMapper;
import com.capstone.marketplace.infrastructure.persistence.repository.OrderItemMongoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
@RequiredArgsConstructor
public class OrderItemRepositoryImpl implements OrderItemRepository {

    private final OrderItemMongoRepository repository;
    private final OrderItemPersistenceMapper mapper;

    @Override
    public List<OrderItem> findByOrderId(String orderId) {
        return repository.findByOrderId(orderId).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<OrderItem> findBySellerId(String sellerId) {
        return repository.findBySellerId(sellerId).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<OrderItem> findByOrderIdAndSellerId(String orderId, String sellerId) {
        return repository.findByOrderIdAndSellerId(orderId, sellerId).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<OrderItem> findByProductId(String productId) {
        return repository.findByProductId(productId).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<OrderItem> findByOrderIdIn(List<String> orderIds) {
        return repository.findByOrderIdIn(orderIds).stream().map(mapper::toDomain).toList();
    }

    @Override
    public List<OrderItem> saveAll(List<OrderItem> orderItems) {
        return repository.saveAll(orderItems.stream().map(mapper::toDocument).toList())
                .stream()
                .map(mapper::toDomain)
                .toList();
    }
}
