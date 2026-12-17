package com.campusfix.security.dto.request;

public record StaffLoginRequestDTO(
        String email,
        String password,
        String firstName,
        String lastName
) {
}
