package com.capstone.marketplace.infrastructure.repository;

import com.capstone.marketplace.domain.entity.OrderItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderItemRepository extends MongoRepository<OrderItem, String> {

    List<OrderItem> findByOrderId(String orderId);

    List<OrderItem> findBySellerId(String sellerId);

    List<OrderItem> findByOrderIdAndSellerId(String orderId, String sellerId);

    List<OrderItem> findByProductId(String productId);

    List<OrderItem> findByOrderIdIn(List<String> orderIds);
}
