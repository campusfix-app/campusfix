package com.campusfix.security.dto.request;

public record StaffRegisterRequestDTO(
        String employeeId,
        String firstName,
        String lastName,
        String email,
        String password,
        String phoneNumber,
        String role,
        String specialty
) {
}