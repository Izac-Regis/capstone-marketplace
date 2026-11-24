package com.capstone.marketplace.domain.repository;

import com.capstone.marketplace.application.dto.common.PageQuery;
import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.domain.model.Order;

import java.util.List;
import java.util.Optional;

public interface OrderRepository {

    Optional<Order> findById(String id);

    Optional<Order> findByIdAndBuyerId(String id, String buyerId);

    PageResult<Order> findByBuyerId(String buyerId, PageQuery pageQuery);

    PageResult<Order> findByIdIn(List<String> ids, PageQuery pageQuery);

    List<Order> findByBuyerIdAndStatus(String buyerId, Order.OrderStatus status);

    Order save(Order order);
}
