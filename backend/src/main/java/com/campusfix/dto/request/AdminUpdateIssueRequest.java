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
        @Size(max = 2000, message = "Status note must not exceed 2000 characters")
        String statusNote,
        @EnumSubset(
                anyOf = {"LOW", "MEDIUM", "HIGH"},
                message = "Severity must be one of: LOW, MEDIUM, HIGH"
        )
        Severity severity,
        Boolean validated,
        Boolean escalated,
        Instant slaDueAt,
        @Size(min = 3, max = 255, message = "Title must be between 3 and 255 characters")
        String title,
        @Size(min = 5, max = 5000, message = "Description must be between 5 and 5000 characters")
        String description,
        @Size(min = 1, max = 80, message = "Room must be between 1 and 80 characters")
        String room
) {
}