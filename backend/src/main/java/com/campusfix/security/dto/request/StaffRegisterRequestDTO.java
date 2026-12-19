package com.campusfix.security.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record StaffRegisterRequestDTO(
        @NotBlank(message = "Employee ID is required")
        @Size(max = 30, message = "Employee ID must not exceed 30 characters")
        String employeeId,

        @NotBlank(message = "First name is required")
        @Size(max = 60, message = "First name must not exceed 60 characters")
        String firstName,

        @Size(max = 60, message = "Last name must not exceed 60 characters")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 150, message = "Email must not exceed 150 characters")
        String email,

        @NotBlank(message = "Password is required")
        @Size(max = 255, message = "Password must not exceed 255 characters")
        String password,

        @Size(max = 25, message = "Phone number must not exceed 25 characters")
        String phoneNumber,

        @NotBlank(message = "Role is required")
        @Pattern(
                regexp = "^(?i)(ADMIN|DISPATCHER|TECHNICIAN)$",
                message = "Role must be ADMIN, DISPATCHER, or TECHNICIAN"
        )
        String role,

        @Pattern(
                regexp = "^(?i)(ELECTRICAL|PLUMBING|HVAC|IT|CARPENTRY|GENERAL)$",
                message = "Specialty must be one of: ELECTRICAL, PLUMBING, HVAC, IT, CARPENTRY, GENERAL"
        )
        String specialty
) {
}