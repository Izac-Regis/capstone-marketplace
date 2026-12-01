package com.capstone.marketplace.presentation.exception;

import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.BusinessException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.InvalidQueryParameterException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.exception.UnauthorizedException;
import com.capstone.marketplace.presentation.dto.common.ErrorResponse;
import com.capstone.marketplace.presentation.dto.jsonapi.JsonApiErrorResponse;
import org.junit.jupiter.api.Test;
import org.springframework.core.MethodParameter;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;

class ExceptionHandlersTest {

    @Test
    void globalExceptionHandler_handlesAllExceptions() {
        GlobalExceptionHandler handler = new GlobalExceptionHandler();
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/v1/test");

        ResponseEntity<ErrorResponse> badCreds = handler.handleBadCredentials(
                new BadCredentialsException("bad"), request);
        assertEquals(HttpStatus.UNAUTHORIZED, badCreds.getStatusCode());

        ResponseEntity<ErrorResponse> denied = handler.handleAccessDenied(
                new AccessDeniedException("denied"), request);
        assertEquals(HttpStatus.FORBIDDEN, denied.getStatusCode());

        BeanPropertyBindingResult bindingResult = new BeanPropertyBindingResult(new Object(), "req");
        bindingResult.addError(new FieldError("req", "name", "required"));
        MethodArgumentNotValidException validationEx = new MethodArgumentNotValidException(
                mock(MethodParameter.class), bindingResult);
        ResponseEntity<ErrorResponse> validation = handler.handleValidationErrors(validationEx, request);
        assertEquals(HttpStatus.BAD_REQUEST, validation.getStatusCode());
        assertEquals(1, validation.getBody().details().size());

        ResponseEntity<ErrorResponse> maxUpload = handler.handleMaxUploadSize(
                new MaxUploadSizeExceededException(5_000_000L), request);
        assertEquals(HttpStatus.BAD_REQUEST, maxUpload.getStatusCode());

        ResponseEntity<ErrorResponse> badReq = handler.handleBusiness(
                new BadRequestException("BAD", "msg", List.of(Map.of("k", "v"))), request);
        assertEquals(HttpStatus.BAD_REQUEST, badReq.getStatusCode());
        assertNotNull(badReq.getBody().details());

        ResponseEntity<ErrorResponse> conflict = handler.handleBusiness(
                new ConflictException("CONF", "msg", List.of("d1")), request);
        assertEquals(HttpStatus.CONFLICT, conflict.getStatusCode());

        ResponseEntity<ErrorResponse> notFound = handler.handleBusiness(
                new ResourceNotFoundException("NF", "msg"), request);
        assertEquals(HttpStatus.NOT_FOUND, notFound.getStatusCode());

        ResponseEntity<ErrorResponse> unauth = handler.handleBusiness(
                new UnauthorizedException("UNAUTH", "msg"), request);
        assertEquals(HttpStatus.UNAUTHORIZED, unauth.getStatusCode());

        BusinessException customBusiness = new BusinessException("CUSTOM", "msg") {};
        assertEquals(HttpStatus.BAD_REQUEST, handler.handleBusiness(customBusiness, request).getStatusCode());

        ResponseEntity<ErrorResponse> generic = handler.handleGeneric(new RuntimeException("boom"), request);
        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, generic.getStatusCode());
    }

    @Test
    void productExceptionHandler_handlesInvalidQueryParameter() {
        ProductExceptionHandler handler = new ProductExceptionHandler();
        ResponseEntity<JsonApiErrorResponse> response = handler.handleInvalidQueryParameter(
                new InvalidQueryParameterException("sort", "Invalid sort"));

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("application/vnd.api+json", response.getHeaders().getContentType().toString());
        assertEquals(1, response.getBody().errors().size());
        assertEquals("sort", response.getBody().errors().get(0).source().parameter());
    }
}
