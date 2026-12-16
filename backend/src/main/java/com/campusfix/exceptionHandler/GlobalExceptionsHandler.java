package com.campusfix.exceptionHandler;

import com.campusfix.exceptions.*;
import com.campusfix.exceptions.BuildingNotFoundException;
import com.campusfix.exceptions.InactiveBuildingException;
import com.campusfix.exceptions.IssueNotFoundException;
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
    public ResponseEntity<Map<String,Object>> handlerMethodArgumentNotValid(MethodArgumentNotValidException e) {
        String message = e.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(err -> err.getField() + ": " + err.getDefaultMessage())
                .reduce((a,b) -> a + "; " + b)
                .orElse("Validation Failed");
        return buildErrorResponse(HttpStatus.BAD_REQUEST,message);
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
}
