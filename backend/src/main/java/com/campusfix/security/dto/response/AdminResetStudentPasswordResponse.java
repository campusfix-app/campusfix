package com.campusfix.security.dto.response;

public record AdminResetStudentPasswordResponse(
        String username,
        String temporaryPassword
) {
}
