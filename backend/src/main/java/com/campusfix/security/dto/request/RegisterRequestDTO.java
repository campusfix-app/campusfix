package com.campusfix.security.dto.request;

public record RegisterRequestDTO(
        String username,
        String password,
        String firstName,
        String lastName) {
}
