package com.campusfix.dto.response;

import java.time.Instant;

public record ReporterUserResponse(
        Long id,
        String username,
        String firstName,
        String lastName,
        Boolean isActive,
        Instant createdAt,
        Instant updatedAt
) {
}