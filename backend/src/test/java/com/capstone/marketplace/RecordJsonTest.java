package com.capstone.marketplace;

import com.capstone.marketplace.presentation.dto.common.ErrorResponse;
import com.capstone.marketplace.presentation.dto.order.BuyerOrderResponse;
import com.capstone.marketplace.presentation.dto.product.ProductDetailResponse;
import com.capstone.marketplace.presentation.dto.product.ProductUpdateRequest;
import com.capstone.marketplace.presentation.dto.review.ReviewCreateRequest;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RecordJsonTest {

    private final ObjectMapper mapper = new ObjectMapper()
            .findAndRegisterModules()
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

    @Test
    void serializesIsActiveAsIsActive() throws Exception {
        ProductDetailResponse response = new ProductDetailResponse(
                "1", "Produto", "Descrição", BigDecimal.ONE, 1, true,
                List.of(), "Categoria", Instant.parse("2026-01-01T00:00:00Z"), null,
                4.3D, 7
        );

        String json = mapper.writeValueAsString(response);

        assertTrue(json.contains("\"isActive\":true"), json);
        assertTrue(json.contains("\"images\":[]"), json);
        assertTrue(json.contains("\"category\":\"Categoria\""), json);
        assertTrue(json.contains("\"createdAt\":\"2026-01-01T00:00:00Z\""), json);
        assertTrue(json.contains("\"ratingAverage\":4.3"), json);
        assertTrue(json.contains("\"ratingCount\":7"), json);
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
