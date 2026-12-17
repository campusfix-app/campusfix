package com.campusfix.dto.request;

public record AdminUpdateBuildingRequest(
        String code,
        String name,
        String zone,
        Boolean isActive
) {
}
