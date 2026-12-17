package com.campusfix.dto.response;

import com.campusfix.entities.enums.AreaType;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.IssueType;
import com.campusfix.entities.enums.Severity;

import java.time.Instant;
import java.time.LocalDate;

public record IssueResponse(
        Long id,
        Long buildingId,
        String buildingCode,
        String buildingName,
        AreaType areaType,
        IssueType issueType,
        Severity severity,
        String room,
        String description,
        String photoUrl,
        IssueStatus status,
        Integer reportCount,
        Boolean validated,
        Boolean escalated,
        Instant slaDueAt,
        String statusNote,
        Instant createdAt,
        Instant updatedAt,
        String title,
        boolean hasReported
) {
}