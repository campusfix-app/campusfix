package com.campusfix.controllers;

import com.campusfix.dto.request.CreateIssueRequest;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.repositories.IssueVoteRepository;
import com.campusfix.security.userDetail.ReporterUserDetails;
import com.campusfix.services.IssueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/issue")
public class IssueController {
    private final IssueService issueService;


    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    // save issues
    @PostMapping("/create")
    public ResponseEntity<IssueResponse> createIssue(@Valid @RequestBody CreateIssueRequest request,
                                                     Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(auth -> "ROLE_ADMIN".equals(auth.getAuthority()));
        if (isAdmin || !(authentication.getPrincipal() instanceof ReporterUserDetails userDetails)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        IssueResponse response = issueService.createIssue(request, userDetails.getId());
        return ResponseEntity.ok().body(response);
    }
    @GetMapping("/{id}")
    public ResponseEntity<IssueResponse> findById(@PathVariable Long id,@AuthenticationPrincipal ReporterUserDetails reporter) {
        Long reporterId = reporter != null ? reporter.getId() : null;
        IssueResponse response = issueService.findById(id, reporterId);
        return ResponseEntity.ok().body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<List<IssueResponse>> getALLIssues(@AuthenticationPrincipal ReporterUserDetails reporter) {
        Long reporterId = reporter != null ? reporter.getId() : null;
        List<IssueResponse> response = issueService.getAllIssues(reporterId);
        return ResponseEntity.ok().body(response);
    }

    @GetMapping("/search/issues")
    public ResponseEntity<List<IssueResponse>> searchIssues(
            @RequestParam(required = false) Long buildingId,
            @RequestParam(required = false) IssueStatus status,
            @RequestParam(required = false) String q,
            @AuthenticationPrincipal ReporterUserDetails reporter) {   // 👈 new
        Long reporterId = reporter != null ? reporter.getId() : null;  // 👈 new
        List<IssueResponse> issues =
                issueService.searchIssues(buildingId, status, q, reporterId); // 👈 new arg
        return ResponseEntity.ok().body(issues);
    }

    @PostMapping("/{id}/metoo")
    public ResponseEntity<IssueResponse> meToo(@PathVariable Long id,
                                               @AuthenticationPrincipal ReporterUserDetails reporter) {
        if (reporter == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        IssueResponse response = issueService.meToo(id,reporter.getId());
        return ResponseEntity.ok().body(response);
    }

    @GetMapping("/mine")
    public ResponseEntity<List<IssueResponse>> getMyReports(@AuthenticationPrincipal ReporterUserDetails reporter) {
        if (reporter.getUser() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(issueService.getMyReportedIssues(reporter.getUser().getId()));
    }
    @GetMapping("/voted")
    public ResponseEntity<List<IssueResponse>> getMeTooIssues(@AuthenticationPrincipal ReporterUserDetails reporter) {
        if (reporter.getUser() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(issueService.getMyVotedIssues(reporter.getUser().getId()));
    }






}
