package com.capstone.marketplace.domain.exception;

import lombok.Getter;

@Getter
public class InvalidQueryParameterException extends BadRequestException {

    private final String parameter;

    public InvalidQueryParameterException(String parameter, String message) {
        super("INVALID_QUERY_PARAMETER", message);
        this.parameter = parameter;
    }
}
