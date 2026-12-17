package com.campusfix.security.dto.response;

public record StaffResponseDTO(
        Long id,
        String employeeId,
        String email,
        String firstName,
        String lastName,
        String role,
        String specialty,
        Boolean isActive
) {
}