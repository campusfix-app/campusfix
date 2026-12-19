package com.campusfix.security.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ReporterRegisterRequestDTO(
        @NotBlank(message = "Username is required")
        @Size(min = 3, max = 100, message = "Username must be between 3 and 100 characters")
        @Pattern(
                regexp = "^[A-Za-z0-9_]+$",
                message = "Username can only contain letters, numbers, and underscores"
        )
        String username,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 255, message = "Password must be between 8 and 255 characters")
        String password,

        @NotBlank(message = "First name is required")
        @Size(min = 2, max = 225, message = "First name must be between 2 and 225 characters")
        String firstName,

        @Size(min = 2, max = 225, message = "Last name must be between 2 and 225 characters")
        String lastName) {
}
