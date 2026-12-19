package com.campusfix.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminCreateBuildingRequest(
        @NotBlank(message = "Code of building cannot be blank")
        @Size(max = 20, message = "Building code must not exceed 20 characters")
        String code,

        @NotBlank(message = "Name of building cannot be blank")
        @Size(max = 120, message = "Building name must not exceed 120 characters")
        String name,

        @Size(max = 60, message = "Zone must not exceed 60 characters")
        String zone,

        Boolean isActive
) {
}
