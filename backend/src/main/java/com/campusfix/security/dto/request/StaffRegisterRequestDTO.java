package com.campusfix.security.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record StaffRegisterRequestDTO(
        @NotBlank(message = "Employee ID is required")
        @Size(min = 2, max = 30, message = "Employee ID must be between 2 and 30 characters")
        String employeeId,

        @NotBlank(message = "First name is required")
        @Size(min = 2, max = 60, message = "First name must be between 2 and 60 characters")
        String firstName,

        @Size(min = 2, max = 60, message = "Last name must be between 2 and 60 characters")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(min = 5, max = 150, message = "Email must be between 5 and 150 characters")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 255, message = "Password must be between 8 and 255 characters")
        String password,

        @Size(min = 7, max = 25, message = "Phone number must be between 7 and 25 characters")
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