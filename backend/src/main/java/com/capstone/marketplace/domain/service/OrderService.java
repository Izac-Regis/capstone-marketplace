package com.capstone.marketplace.domain.service;

import com.capstone.marketplace.infrastructure.web.dto.common.PageResponse;
import com.capstone.marketplace.infrastructure.web.dto.order.BuyerOrderResponse;
import com.capstone.marketplace.infrastructure.web.dto.order.CheckoutRequest;
import com.capstone.marketplace.infrastructure.web.dto.order.CheckoutResponse;
import com.capstone.marketplace.infrastructure.web.dto.order.SellerOrderResponse;
import org.springframework.stereotype.Service;

/**
 * Serviço de Pedidos e Checkout – Esqueleto inicial para desenvolvimento das regras de negócio.
 */
@Service
public class OrderService {

    public CheckoutResponse checkout(String buyerId, CheckoutRequest request) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public PageResponse<BuyerOrderResponse> getBuyerOrders(String buyerId, int page, int size) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public BuyerOrderResponse getBuyerOrderById(String buyerId, String orderId) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }

    public PageResponse<SellerOrderResponse> getSellerOrders(String sellerId, int page, int size) {
        // TODO: A ser desenvolvido
        throw new UnsupportedOperationException("A ser implementado");
    }
}
