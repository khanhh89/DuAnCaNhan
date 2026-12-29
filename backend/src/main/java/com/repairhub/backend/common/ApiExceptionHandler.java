package com.repairhub.backend.common;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import java.time.Instant;
import java.util.*;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(DomainException.class)
    public ResponseEntity<Map<String, Object>> domain(DomainException e) {
        return ResponseEntity.status(e.status)
                .body(Map.of("success", false, "message", e.getMessage(), "timestamp", Instant.now().toString()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> validation(MethodArgumentNotValidException e) {
        return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getBindingResult()
                .getFieldErrors().stream().map(x -> x.getField() + ": " + x.getDefaultMessage()).toList()));
    }

    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> conflict(Exception e) {
        return ResponseEntity.status(409)
                .body(Map.of("success", false, "message", "A record with the same unique value already exists"));
    }

    @ExceptionHandler({
            org.springframework.security.access.AccessDeniedException.class,
            org.springframework.security.authorization.AuthorizationDeniedException.class
    })
    public ResponseEntity<Map<String, Object>> accessDenied(Exception e) {
        return ResponseEntity.status(403)
                .body(Map.of("success", false, "message", "Access denied", "timestamp", Instant.now().toString()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> unexpected(Exception e) {
        return ResponseEntity.status(500).body(Map.of("success", false, "message", "Internal server error"));
    }
}
