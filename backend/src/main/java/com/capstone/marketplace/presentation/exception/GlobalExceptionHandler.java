package com.capstone.marketplace.presentation.exception;

import com.capstone.marketplace.domain.exception.BadRequestException;
import com.capstone.marketplace.domain.exception.BusinessException;
import com.capstone.marketplace.domain.exception.ConflictException;
import com.capstone.marketplace.domain.exception.ForbiddenException;
import com.capstone.marketplace.domain.exception.ResourceNotFoundException;
import com.capstone.marketplace.domain.exception.UnauthorizedException;
import com.capstone.marketplace.presentation.dto.common.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Map<Class<? extends BusinessException>, HttpStatus> STATUS_BY_EXCEPTION = Map.of(
            BadRequestException.class, HttpStatus.BAD_REQUEST,
            ConflictException.class, HttpStatus.CONFLICT,
            ForbiddenException.class, HttpStatus.FORBIDDEN,
            ResourceNotFoundException.class, HttpStatus.NOT_FOUND,
            UnauthorizedException.class, HttpStatus.UNAUTHORIZED
    );

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> handleBadCredentials(BadCredentialsException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(buildResponse("INVALID_CREDENTIALS", "Credenciais inválidas.", null, request.getRequestURI()));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(buildResponse("FORBIDDEN", "Usuário autenticado sem permissão para a operação.", null, request.getRequestURI()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationErrors(MethodArgumentNotValidException ex, HttpServletRequest request) {
        List<Map<String, String>> details = ex.getBindingResult().getFieldErrors().stream()
                .map(this::formatFieldError)
                .toList();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(buildResponse("VALIDATION_ERROR", "Dados inválidos na requisição.", details, request.getRequestURI()));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> handleMaxUploadSize(MaxUploadSizeExceededException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(buildResponse("IMAGE_TOO_LARGE", "Arquivo excede o tamanho máximo permitido (5 MB).", null, request.getRequestURI()));
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusiness(BusinessException ex, HttpServletRequest request) {
        log.warn("{}: {} - {}", ex.getClass().getSimpleName(), ex.getCode(), ex.getMessage());
        return ResponseEntity.status(resolveStatus(ex))
                .body(buildResponse(ex.getCode(), ex.getMessage(), extractDetails(ex), request.getRequestURI()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneric(Exception ex, HttpServletRequest request) {
        log.error("Unhandled exception at " + request.getRequestURI(), ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(buildResponse("INTERNAL_SERVER_ERROR", "Erro interno no servidor.", null, request.getRequestURI()));
    }

    private Map<String, String> formatFieldError(FieldError error) {
        Map<String, String> map = new HashMap<>();
        map.put("field", error.getField());
        map.put("message", error.getDefaultMessage());
        return map;
    }

    private HttpStatus resolveStatus(BusinessException ex) {
        return STATUS_BY_EXCEPTION.entrySet().stream()
                .filter(entry -> entry.getKey().isInstance(ex))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse(HttpStatus.BAD_REQUEST);
    }

    private List<?> extractDetails(BusinessException ex) {
        if (ex instanceof BadRequestException badRequest) {
            return badRequest.getDetails();
        }
        if (ex instanceof ConflictException conflict) {
            return conflict.getDetails();
        }
        return null;
    }

    private ErrorResponse buildResponse(String code, String message, List<?> details, String path) {
        return new ErrorResponse(code, message, details, Instant.now(), path);
    }
}
