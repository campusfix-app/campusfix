package com.campusfix.exceptionHandler;

import com.campusfix.exceptions.*;
import com.campusfix.exceptions.BuildingNotFoundException;
import com.campusfix.exceptions.InactiveBuildingException;
import com.campusfix.exceptions.IssueNotFoundException;
import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AccountExpiredException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionsHandler {
    @ExceptionHandler(BuildingNotFoundException.class)
    public ResponseEntity<Map<String,Object>> handleBuildingNotFound(BuildingNotFoundException e) {
        return buildErrorResponse(HttpStatus.NOT_FOUND,e.getMessage());
    }
    @ExceptionHandler(InactiveBuildingException.class)
    public ResponseEntity<Map<String,Object>> handleInactiveBuilding(InactiveBuildingException e) {
        return buildErrorResponse(HttpStatus.CONFLICT,e.getMessage());
    }
    @ExceptionHandler(IssueNotFoundException.class)
    public ResponseEntity<Map<String,Object>> handleIssueNotFound(IssueNotFoundException e) {
        return buildErrorResponse(HttpStatus.NOT_FOUND,e.getMessage());
    }
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String,Object>> handleUnReadable(HttpMessageNotReadableException e) {
        return buildErrorResponse(HttpStatus.BAD_REQUEST,"Malformed request body");
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handlerMethodArgumentNotValid(MethodArgumentNotValidException e) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors().forEach(err ->
                fieldErrors.merge(
                        err.getField(),
                        err.getDefaultMessage() != null ? err.getDefaultMessage() : "Invalid value",
                        (a, b) -> a + "; " + b
                )
        );
        e.getBindingResult().getGlobalErrors().forEach(err ->
                fieldErrors.merge(
                        err.getObjectName(),
                        err.getDefaultMessage() != null ? err.getDefaultMessage() : "Invalid request",
                        (a, b) -> a + "; " + b
                )
        );
        return buildValidationErrorResponse("Validation failed", fieldErrors);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConstraintViolation(ConstraintViolationException e) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        e.getConstraintViolations().forEach(violation -> {
            String path = violation.getPropertyPath() != null ? violation.getPropertyPath().toString() : "parameter";
            int lastDot = path.lastIndexOf('.');
            String field = lastDot >= 0 ? path.substring(lastDot + 1) : path;
            String msg = violation.getMessage() != null ? violation.getMessage() : "Invalid value";
            fieldErrors.merge(field, msg, (a, b) -> a + "; " + b);
        });
        return buildValidationErrorResponse("Validation failed", fieldErrors);
    }
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleTypeMismatch(MethodArgumentTypeMismatchException e) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        String param = e.getName() != null ? e.getName() : "parameter";
        fieldErrors.put(param, "Invalid value '" + e.getValue() + "'");
        return buildValidationErrorResponse("Invalid request parameter", fieldErrors);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException e) {
        return buildErrorResponse(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(InvalidPasswordException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidPassword(InvalidPasswordException e) {
        return buildErrorResponse(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(InvalidResetTokenException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidResetToken(InvalidResetTokenException e) {
        return buildErrorResponse(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(AccountDisabledException.class)
    public ResponseEntity<Map<String, Object>> handleAccountDisabled(AccountDisabledException e) {
        return buildErrorResponse(HttpStatus.FORBIDDEN, e.getMessage());
    }

    @ExceptionHandler(ReporterNotFoundException.class)
    public ResponseEntity<Map<String,Object>> handleReporterNotFound(ReporterNotFoundException e) {
        return buildErrorResponse(HttpStatus.FORBIDDEN,e.getMessage());
    }
    @ExceptionHandler(DuplicateIssueException.class)
    public ResponseEntity<Map<String,Object>> handleDuplicateIssue(DuplicateIssueException e) {
        return buildErrorResponse(HttpStatus.CONFLICT, e.getMessage());
    }
    @ExceptionHandler(UsernameAlreadyExists.class)
    public ResponseEntity<Map<String,Object>> handleUsernameExists(UsernameAlreadyExists e) {
        return buildErrorResponse(HttpStatus.CONFLICT,e.getMessage());
    }
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String,Object>> handleBadCredential(BadCredentialsException e) {
        return buildErrorResponse(HttpStatus.UNAUTHORIZED, "Invalid username or password");
    }
    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<Map<String,Object>> handleUsernameNotFound(UsernameNotFoundException e) {
        return buildErrorResponse(HttpStatus.UNAUTHORIZED, "Invalid username or password");
    }
    
    @ExceptionHandler(AccountExpiredException.class)
    public ResponseEntity<Map<String,Object>> handleExpiredAccount(AccountExpiredException e) {
        return buildErrorResponse(HttpStatus.FORBIDDEN, e.getMessage());
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<Map<String,Object>> handleAuthenticationException(AuthenticationException e) {
        return buildErrorResponse(HttpStatus.UNAUTHORIZED, e.getMessage());
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String,Object>> handleAccessDenied(AccessDeniedException e) {
        return buildErrorResponse(HttpStatus.FORBIDDEN, e.getMessage());
    }

    // helper method
    public ResponseEntity<Map<String,Object>> buildErrorResponse(HttpStatus status,String message) {
        Map<String ,Object> body = new LinkedHashMap<>();
        body.put("timestamp", Instant.now());
        body.put("status",status.value());
        body.put("error",status.getReasonPhrase());
        body.put("message",message);
        return ResponseEntity.status(status).body(body);
    }

    private ResponseEntity<Map<String, Object>> buildValidationErrorResponse(
            String message,
            Map<String, String> fieldErrors
    ) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", Instant.now());
        body.put("status", HttpStatus.BAD_REQUEST.value());
        body.put("error", HttpStatus.BAD_REQUEST.getReasonPhrase());
        body.put("message", message);
        body.put("errors", fieldErrors);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }
}
