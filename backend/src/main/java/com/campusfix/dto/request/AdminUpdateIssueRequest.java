package com.campusfix.dto.request;

import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.Severity;
import com.campusfix.validation.EnumSubset;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public record AdminUpdateIssueRequest(
        @EnumSubset(
                anyOf = {"PENDING", "IN_PROGRESS", "RESOLVED"},
                message = "Status must be one of: PENDING, IN_PROGRESS, RESOLVED"
        )
        IssueStatus status,
        String statusNote,
        @EnumSubset(
                anyOf = {"LOW", "MEDIUM", "HIGH"},
                message = "Severity must be one of: LOW, MEDIUM, HIGH"
        )
        Severity severity,
        Boolean validated,
        Boolean escalated,
        Instant slaDueAt,
        @Size(max = 255, message = "Title must not exceed 255 characters")
        String title,
        String description,
        @Size(max = 80, message = "Room must not exceed 80 characters")
        String room
) {
}