package com.capstone.marketplace.domain.exception;

import lombok.Getter;

import java.util.List;

/**
 * Lançada para requisições inválidas ou com formato incorreto (400).
 */
@Getter
public class BadRequestException extends BusinessException {

    private final List<?> details;

    public BadRequestException(String code, String message) {
        super(code, message);
        this.details = List.of();
    }

    public BadRequestException(String code, String message, List<?> details) {
        super(code, message);
        this.details = details != null ? details : List.of();
    }
}
