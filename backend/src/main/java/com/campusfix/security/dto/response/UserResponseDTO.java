package com.campusfix.security.dto.response;

public record UserResponseDTO(
        Long id,
        String username,
        String firstName,
        String lastName,
        Boolean isActive) {
}
