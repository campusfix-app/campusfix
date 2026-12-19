package com.campusfix.security.controller;

import com.campusfix.security.dto.request.ChangePasswordRequest;
import com.campusfix.security.dto.request.StaffLoginRequestDTO;
import com.campusfix.security.dto.request.StaffRegisterRequestDTO;
import com.campusfix.security.dto.response.StaffResponseDTO;
import com.campusfix.security.service.PasswordManagementService;
import com.campusfix.security.service.StaffAuthService;
import com.campusfix.security.userDetail.StaffUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/staff/auth")
public class StaffAuthController {

    private final StaffAuthService staffAuthService;
    private final PasswordManagementService passwordManagementService;

    public StaffAuthController(
            StaffAuthService staffAuthService,
            PasswordManagementService passwordManagementService
    ) {
        this.staffAuthService = staffAuthService;
        this.passwordManagementService = passwordManagementService;
    }

    @PostMapping("/register")
    public ResponseEntity<StaffResponseDTO> register(@Valid @RequestBody StaffRegisterRequestDTO request) {
        StaffResponseDTO response = staffAuthService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<StaffResponseDTO> login(
            @Valid @RequestBody StaffLoginRequestDTO request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        StaffResponseDTO response = staffAuthService.login(request, httpRequest, httpResponse);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest httpRequest) {
        staffAuthService.logout(httpRequest);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<StaffResponseDTO> me(@AuthenticationPrincipal StaffUserDetails staffUserDetails) {
        if (staffUserDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(staffAuthService.toResponse(staffUserDetails.getUser()));
    }

    @PostMapping("/change-password")
    public ResponseEntity<Void> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal StaffUserDetails staffUserDetails,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        if (staffUserDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        passwordManagementService.changeStaffPassword(
                staffUserDetails.getId(),
                request,
                httpRequest,
                httpResponse
        );
        return ResponseEntity.noContent().build();
    }
}