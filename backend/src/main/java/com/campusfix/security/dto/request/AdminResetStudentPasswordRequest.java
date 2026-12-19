package com.campusfix.security.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AdminResetStudentPasswordRequest(
        @NotBlank(message = "Username is required")
        @Size(min = 3, max = 100, message = "Username must be between 3 and 100 characters")
        @Pattern(
                regexp = "^[A-Za-z0-9_]+$",
                message = "Username can only contain letters, numbers, and underscores"
        )
        String username
) {
}
