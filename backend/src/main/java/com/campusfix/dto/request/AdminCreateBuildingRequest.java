package com.campusfix.dto.request;

public record AdminCreateBuildingRequest(
        String code,
        String name,
        String zone,
        Boolean isActive
) {
}
