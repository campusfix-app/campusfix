package com.campusfix.security.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record StaffLoginRequestDTO(
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(min = 5, max = 150, message = "Email must be between 5 and 150 characters")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 1, max = 255, message = "Password must not exceed 255 characters")
        String password
) {
}
