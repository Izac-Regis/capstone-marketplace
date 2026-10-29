package com.capstone.marketplace;

import com.capstone.marketplace.presentation.dto.common.ErrorResponse;
import com.capstone.marketplace.presentation.dto.order.BuyerOrderResponse;
import com.capstone.marketplace.presentation.dto.product.ProductDetailResponse;
import com.capstone.marketplace.presentation.dto.product.ProductUpdateRequest;
import com.capstone.marketplace.presentation.dto.review.ReviewCreateRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RecordJsonTest {

    private final ObjectMapper mapper = new ObjectMapper().findAndRegisterModules();

    @Test
    void serializesIsActiveAsIsActive() throws Exception {
        ProductDetailResponse response = new ProductDetailResponse(
                "1", "Produto", "Descrição", BigDecimal.ONE, 1, true, null
        );

        String json = mapper.writeValueAsString(response);

        assertTrue(json.contains("\"isActive\":true"), json);
    }

    @Test
    void deserializesIsActive() throws Exception {
        ProductUpdateRequest request = mapper.readValue(
                "{\"name\":\"Produto\",\"price\":1,\"stock\":1,\"isActive\":true}",
                ProductUpdateRequest.class
        );

        assertEquals(Boolean.TRUE, request.isActive());
    }

    @Test
    void deserializesJsonAliases() throws Exception {
        ReviewCreateRequest review = mapper.readValue(
                "{\"rating\":5,\"comment\":\"ok\"}",
                ReviewCreateRequest.class
        );
        BuyerOrderResponse order = mapper.readValue("{\"items\":[]}", BuyerOrderResponse.class);

        assertEquals(5, review.nota());
        assertNotNull(order.itens());
    }

    @Test
    void errorResponseOmitsNullDetailsAndIncludesTimestamp() throws Exception {
        ErrorResponse response = new ErrorResponse("ERROR", "Mensagem", null, null, "/path");

        String json = mapper.writeValueAsString(response);

        assertTrue(json.contains("\"timestamp\""), json);
        assertFalse(json.contains("\"details\""), json);
    }
}
