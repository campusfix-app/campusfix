package com.campusfix.dto.response;

import java.time.Instant;

public record BuildingResponse(
        Long id,
        String code,
        String name,
        String zone,
        Boolean isActive,
        Instant createdAt,
        Instant updatedAt
) {}