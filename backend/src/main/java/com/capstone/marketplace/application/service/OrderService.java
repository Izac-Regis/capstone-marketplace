package com.capstone.marketplace.application.service;

import com.capstone.marketplace.application.dto.common.PageResult;
import com.capstone.marketplace.application.dto.order.BuyerOrderResult;
import com.capstone.marketplace.application.dto.order.CheckoutCommand;
import com.capstone.marketplace.application.dto.order.CheckoutResult;
import com.capstone.marketplace.application.dto.order.SellerOrderResult;

public class OrderService {

    public CheckoutResult checkout(String buyerId, CheckoutCommand command) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public PageResult<BuyerOrderResult> getBuyerOrders(String buyerId, int page, int size) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public BuyerOrderResult getBuyerOrderById(String buyerId, String orderId) {
        throw new UnsupportedOperationException("A ser implementado");
    }

    public PageResult<SellerOrderResult> getSellerOrders(String sellerId, int page, int size) {
        throw new UnsupportedOperationException("A ser implementado");
    }
}
