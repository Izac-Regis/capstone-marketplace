package com.capstone.marketplace.domain.exception;

/**
 * Lançada quando a autenticação falha ou token é inválido/ausente (401).
 */
public class UnauthorizedException extends BusinessException {

    public UnauthorizedException(String code, String message) {
        super(code, message);
    }
}
