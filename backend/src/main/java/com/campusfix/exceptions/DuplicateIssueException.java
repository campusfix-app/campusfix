package com.campusfix.exceptions;

public class DuplicateIssueException extends RuntimeException {
    public DuplicateIssueException(String message) {
        super(message);
    }
}
