package com.capstone.marketplace.domain.exception;

import lombok.Getter;

/**
 * Exceção base de domínio – carrega um código de erro legível por máquina.
 */
@Getter
public class BusinessException extends RuntimeException {

    private final String code;

    public BusinessException(String code, String message) {
        super(message);
        this.code = code;
    }
}
