package com.campusfix.security.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReporterRegisterRequestDTO(
        @NotBlank(message = "Username is required")
        @Size(max = 100, message = "Username must not exceed 100 characters")
        String username,

        @NotBlank(message = "Password is required")
        @Size(max = 255, message = "Password must not exceed 255 characters")
        String password,

        @NotBlank(message = "First name is required")
        @Size(max = 225, message = "First name must not exceed 225 characters")
        String firstName,

        @Size(max = 225, message = "Last name must not exceed 225 characters")
        String lastName) {
}
