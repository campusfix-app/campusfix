package com.campusfix.controllers;

import com.campusfix.dto.request.AdminUpdateIssueRequest;
import com.campusfix.dto.response.AdminIssueResponse;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.security.userDetail.StaffUserDetails;
import com.campusfix.services.IssueService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/issue")
public class AdminIssueActionController {
    private final IssueService issueService;
    public AdminIssueActionController(IssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<AdminIssueResponse>> getAllIssues() {
        return ResponseEntity.ok(issueService.getAllIssuesForAdmin());
    }

    @GetMapping("/deleted")
    public ResponseEntity<List<AdminIssueResponse>> getDeletedIssues() {
        return ResponseEntity.ok(issueService.getDeletedIssuesForAdmin());
    }

    @GetMapping("/{issueId}")
    public ResponseEntity<AdminIssueResponse> getIssue(@PathVariable Long issueId) {
        return ResponseEntity.ok(issueService.getIssueForAdmin(issueId));
    }

    @PatchMapping("update/{issueId}")
    public ResponseEntity<IssueResponse> updateIssue(@PathVariable Long issueId,
                                                     @Valid @RequestBody AdminUpdateIssueRequest request,
                                                     @AuthenticationPrincipal StaffUserDetails admin) {
        Long adminId = admin != null ? admin.getId() : null;
        IssueResponse updated = issueService.updateIssueAsAdmin(issueId,request,adminId);
        return ResponseEntity.ok().body(updated);
    }

    @DeleteMapping("/{issueId}")
    public ResponseEntity<Void> softDeleteIssue(@PathVariable Long issueId,
                                                @AuthenticationPrincipal StaffUserDetails admin) {
        Long adminId = admin != null ? admin.getId() : null;
        issueService.softDeleteIssueAsAdmin(issueId, adminId);
        return ResponseEntity.noContent().build();
    }
}
