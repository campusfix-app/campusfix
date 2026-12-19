package com.campusfix.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminCreateBuildingRequest(
        @NotBlank(message = "Code of building cannot be blank")
        @Size(min = 2, max = 20, message = "Building code must be between 2 and 20 characters")
        String code,

        @NotBlank(message = "Name of building cannot be blank")
        @Size(min = 2, max = 120, message = "Building name must be between 2 and 120 characters")
        String name,

        @Size(min = 2, max = 60, message = "Zone must be between 2 and 60 characters")
        String zone,

        Boolean isActive
) {
}
