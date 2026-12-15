package com.campusfix.security.dto.request;

public record LoginRequestDTO(
        String username,
        String password
) {}
