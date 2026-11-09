package com.capstone.marketplace.presentation.exception;

import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.presentation.controller.ProductController;
import com.capstone.marketplace.presentation.dto.jsonapi.ErrorObject;
import com.capstone.marketplace.presentation.dto.jsonapi.ErrorSource;
import com.capstone.marketplace.presentation.dto.jsonapi.JsonApiErrorResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.List;

@RestControllerAdvice(assignableTypes = ProductController.class)
@Order(Ordered.HIGHEST_PRECEDENCE)
public class ProductExceptionHandler {

    private static final String JSONAPI_MEDIA_TYPE = "application/vnd.api+json";

    @ExceptionHandler(InvalidQueryParameterException.class)
    public ResponseEntity<JsonApiErrorResponse> handleInvalidQueryParameter(InvalidQueryParameterException ex) {
        ErrorObject error = new ErrorObject(
                "400",
                "Invalid query parameter",
                ex.getMessage(),
                new ErrorSource(ex.getParameter()));

        return ResponseEntity
                .badRequest()
                .contentType(MediaType.parseMediaType(JSONAPI_MEDIA_TYPE))
                .body(new JsonApiErrorResponse(List.of(error)));
    }
}
