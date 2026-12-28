package com.campusfix.security.dto.response;

public record ReporterResponseDTO(
        Long id,
        String username,
        String firstName,
        String lastName,
        Boolean isActive,
        Boolean mustChangePassword) {
}
