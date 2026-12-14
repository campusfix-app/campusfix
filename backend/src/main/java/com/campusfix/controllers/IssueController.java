package com.campusfix.controllers;

import com.campusfix.dto.request.CreateIssueRequest;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.services.IssueService;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<IssueResponse> createIssue(@RequestBody CreateIssueRequest request) {
        IssueResponse response = issueService.createIssue(request);
        return ResponseEntity.ok().body(response);
    }
    @GetMapping("/{id}")
    public ResponseEntity<IssueResponse> findById(@PathVariable Long id) {
        IssueResponse response = issueService.findById(id);
        return ResponseEntity.ok().body(response);
    }

    @GetMapping("/all")
    public ResponseEntity<List<IssueResponse>> getALLIssues() {
        List<IssueResponse> response = issueService.getAllIssues();
        return ResponseEntity.ok().body(response);
    }




}
