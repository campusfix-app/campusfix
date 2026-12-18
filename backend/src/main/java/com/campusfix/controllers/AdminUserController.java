package com.campusfix.controllers;

import com.campusfix.dto.response.ReporterUserResponse;
import com.campusfix.services.AdminUserService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @GetMapping
    public ResponseEntity<List<ReporterUserResponse>> getReporters(
            @RequestParam(required = false) Boolean isActive
    ) {
        return ResponseEntity.ok(adminUserService.getReporters(isActive));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReporterUserResponse> getReporter(@PathVariable Long id) {
        return ResponseEntity.ok(adminUserService.getReporterById(id));
    }

    @PatchMapping("/{id}/ban")
    public ResponseEntity<ReporterUserResponse> banReporter(@PathVariable Long id) {
        return ResponseEntity.ok(adminUserService.setReporterActiveState(id, false));
    }

    @PatchMapping("/{id}/unban")
    public ResponseEntity<ReporterUserResponse> unbanReporter(@PathVariable Long id) {
        return ResponseEntity.ok(adminUserService.setReporterActiveState(id, true));
    }
}