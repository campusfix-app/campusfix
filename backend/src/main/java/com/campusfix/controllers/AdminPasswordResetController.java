package com.campusfix.controllers;

import com.campusfix.security.dto.request.AdminResetStudentPasswordRequest;
import com.campusfix.security.dto.response.AdminResetStudentPasswordResponse;
import com.campusfix.security.service.PasswordManagementService;
import com.campusfix.security.userDetail.StaffUserDetails;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AdminPasswordResetController {

    private final PasswordManagementService passwordManagementService;

    public AdminPasswordResetController(PasswordManagementService passwordManagementService) {
        this.passwordManagementService = passwordManagementService;
    }

    @PostMapping("/admin/user/reset-password")
    public ResponseEntity<AdminResetStudentPasswordResponse> resetStudentPassword(
            @Valid @RequestBody AdminResetStudentPasswordRequest request,
            @AuthenticationPrincipal StaffUserDetails staffUserDetails
    ) {
        String staffActor = (staffUserDetails != null && staffUserDetails.getUser() != null)
                ? staffUserDetails.getUsername()
                : "unknown-staff";
        AdminResetStudentPasswordResponse response = passwordManagementService.resetStudentPasswordByAdmin(
                request.username(),
                staffActor
        );
        return ResponseEntity.ok(response);
    }
}
