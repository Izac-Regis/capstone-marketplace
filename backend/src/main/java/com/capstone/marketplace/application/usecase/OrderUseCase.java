package com.capstone.marketplace.application.usecase;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderResult;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.order.SellerOrderResult;
import com.capstone.marketplace.application.service.OrderService;

public class OrderUseCase {

    private final OrderService orderService;

    public OrderUseCase(OrderService orderService) {
        this.orderService = orderService;
    }

    public CheckoutResult checkout(String buyerId, CheckoutCommand command) {
        return orderService.checkout(buyerId, command);
    }

    public PageResult<BuyerOrderResult> getBuyerOrders(String buyerId, int page, int size) {
        return orderService.getBuyerOrders(buyerId, page, size);
    }

    public BuyerOrderResult getBuyerOrderById(String buyerId, String orderId) {
        return orderService.getBuyerOrderById(buyerId, orderId);
    }

    public PageResult<SellerOrderResult> getSellerOrders(String sellerId, int page, int size) {
        return orderService.getSellerOrders(sellerId, page, size);
    }

    public SellerOrderResult getSellerOrderById(String sellerId, String orderId) {
        return orderService.getSellerOrderById(sellerId, orderId);
    }
}
