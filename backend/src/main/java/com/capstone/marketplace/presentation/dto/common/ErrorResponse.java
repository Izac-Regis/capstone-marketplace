package com.capstone.marketplace.presentation.dto.common;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.List;

/**
 * Estrutura padronizada de resposta de erro conforme seção 1.3 do contrato da API.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        String code,
        String message,

        @JsonInclude(JsonInclude.Include.NON_EMPTY)
        List<?> details,

        Instant timestamp,
        String path
) {

    public ErrorResponse {
        if (timestamp == null) {
            timestamp = Instant.now();
        }
    }
}
