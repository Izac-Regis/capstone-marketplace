package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.domain.model.OrderItem;

import java.util.List;

public interface OrderItemRepository {

    List<OrderItem> findByOrderId(String orderId);

    List<OrderItem> findBySellerId(String sellerId);

    List<OrderItem> findByOrderIdAndSellerId(String orderId, String sellerId);

    List<OrderItem> findByProductId(String productId);

    List<OrderItem> findByOrderIdIn(List<String> orderIds);

    List<OrderItem> saveAll(List<OrderItem> orderItems);
}
