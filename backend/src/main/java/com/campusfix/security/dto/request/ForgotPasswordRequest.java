package com.campusfix.security.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ForgotPasswordRequest(
        @NotBlank(message = "Email or username is required")
        @Size(min = 3, max = 150, message = "Identifier must be between 3 and 150 characters")
        String identifier
) {
}
