package com.campusfix.exceptions;

public class ReporterNotFoundException extends RuntimeException {
    public ReporterNotFoundException(String message) {
        super(message);
    }
}
