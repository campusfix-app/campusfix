package com.campusfix.exceptions;

public class InactiveBuildingException extends RuntimeException {
    public InactiveBuildingException(Long id) {
        System.out.println("The building " + id + " is inactive ");
    }
}
