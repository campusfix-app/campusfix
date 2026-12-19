package com.campusfix.security.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record StaffLoginRequestDTO(
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 150, message = "Email must not exceed 150 characters")
        String email,

        @NotBlank(message = "Password is required")
        @Size(max = 255, message = "Password must not exceed 255 characters")
        String password,

        @Size(max = 60, message = "First name must not exceed 60 characters")
        String firstName,

        @Size(max = 60, message = "Last name must not exceed 60 characters")
        String lastName
) {
}
