package com.campusfix.security.controller;


import com.campusfix.security.dto.request.ChangePasswordRequest;
import com.campusfix.security.dto.request.ChangeUsernameRequest;
import com.campusfix.security.dto.request.ForgotPasswordRequest;
import com.campusfix.security.dto.request.ReporterLoginRequestDTO;
import com.campusfix.security.dto.request.ReporterRegisterRequestDTO;
import com.campusfix.security.dto.request.ResetPasswordRequest;
import com.campusfix.security.dto.response.ReporterResponseDTO;
import com.campusfix.security.service.PasswordManagementService;
import com.campusfix.security.service.ReporterAuthService;
import com.campusfix.security.userDetail.ReporterUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
public class ReporterAuthController {

    private final ReporterAuthService authService;
    private final PasswordManagementService passwordManagementService;

    public ReporterAuthController(
            ReporterAuthService authService,
            PasswordManagementService passwordManagementService
    ) {
        this.authService = authService;
        this.passwordManagementService = passwordManagementService;
    }

    @PostMapping("/register")
    public ResponseEntity<ReporterResponseDTO> register(@Valid @RequestBody ReporterRegisterRequestDTO request) {
        ReporterResponseDTO created = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/login")
    public ResponseEntity<ReporterResponseDTO> login(
            @Valid @RequestBody ReporterLoginRequestDTO request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        ReporterResponseDTO user = authService.login(request, httpRequest, httpResponse);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/me")
    public ResponseEntity<ReporterResponseDTO> me(@AuthenticationPrincipal ReporterUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(authService.toResponse(userDetails.getUser()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        authService.logout(request);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/change-username")
    public ResponseEntity<ReporterResponseDTO> changeUsername(
            @Valid @RequestBody ChangeUsernameRequest request,
            @AuthenticationPrincipal ReporterUserDetails userDetails,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        ReporterResponseDTO updated = authService.changeUsername(
                userDetails.getId(),
                request,
                httpRequest,
                httpResponse
        );
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal ReporterUserDetails userDetails,
            HttpServletRequest httpRequest
    ) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        passwordManagementService.changeReporterPassword(userDetails.getId(), request, httpRequest);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully. Please log in again."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordManagementService.requestReporterPasswordReset(request);
        return ResponseEntity.accepted().body(Map.of(
                "message", "If an account matches that identifier, password reset instructions have been sent."
        ));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordManagementService.resetReporterPassword(request);
        return ResponseEntity.ok(Map.of("message", "Password has been reset successfully."));
    }
}
