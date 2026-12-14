package com.campusfix.exceptions;

public class BuildingNotFoundException extends RuntimeException {
    public BuildingNotFoundException(Long id) {
        System.out.println("Building not found for id: " + id);
    }
}
