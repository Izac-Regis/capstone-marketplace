package com.capstone.marketplace.domain.exception;

/**
 * Lançada quando a autenticação falha ou o token é inválido/ausente.
 */
public class UnauthorizedException extends BusinessException {

    public UnauthorizedException(String code, String message) {
        super(code, message);
    }
}
