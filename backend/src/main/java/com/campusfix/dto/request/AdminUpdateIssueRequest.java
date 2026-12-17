package com.campusfix.dto.request;

import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.Severity;
import java.time.Instant;

public record AdminUpdateIssueRequest(
        IssueStatus status,
        String statusNote,
        Severity severity,
        Boolean validated,
        Boolean escalated,
        Instant slaDueAt,
        String title,
        String description,
        String room
) {
}