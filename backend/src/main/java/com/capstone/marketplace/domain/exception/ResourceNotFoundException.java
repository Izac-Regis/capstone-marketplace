package com.capstone.marketplace.domain.exception;

/**
 * Lançada quando um recurso não é encontrado.
 */
public class ResourceNotFoundException extends BusinessException {

    public ResourceNotFoundException(String code, String message) {
        super(code, message);
    }
}
