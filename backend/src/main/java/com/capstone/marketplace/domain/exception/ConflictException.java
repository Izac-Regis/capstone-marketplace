package com.capstone.marketplace.domain.exception;

import lombok.Getter;

import java.util.List;

/**
 * Lançada em situações de conflito (409): e-mail duplicado, estoque
 * insuficiente, preço alterado, chave de idempotência reutilizada, etc.
 */
@Getter
public class ConflictException extends BusinessException {

    private final List<?> details;

    public ConflictException(String code, String message) {
        super(code, message);
        this.details = List.of();
    }

    public ConflictException(String code, String message, List<?> details) {
        super(code, message);
        this.details = details != null ? details : List.of();
    }
}
