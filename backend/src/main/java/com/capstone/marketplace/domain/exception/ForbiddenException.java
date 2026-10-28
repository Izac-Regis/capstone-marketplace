package com.capstone.marketplace.domain.exception;

/**
 * Lançada quando o usuário autenticado não tem permissão para a operação (403).
 */
public class ForbiddenException extends BusinessException {

    public ForbiddenException(String code, String message) {
        super(code, message);
    }
}
