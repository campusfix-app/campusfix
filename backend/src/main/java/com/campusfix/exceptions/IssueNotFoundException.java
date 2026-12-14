package com.campusfix.exceptions;

public class IssueNotFoundException extends RuntimeException {
    public IssueNotFoundException(Long id) {
        System.out.println("Issue not found with id: " + id);
    }
}
