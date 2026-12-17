package com.campusfix.security.dto.request;

public record ReporterRegisterRequestDTO(
        String username,
        String password,
        String firstName,
        String lastName) {
}
