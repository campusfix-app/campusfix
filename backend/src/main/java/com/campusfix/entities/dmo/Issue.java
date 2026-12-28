package com.campusfix.entities.dmo;

import com.campusfix.entities.base.BaseEntity;
import com.campusfix.entities.enums.AreaType;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.IssueType;
import com.campusfix.entities.enums.Severity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "issues")
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PUBLIC)
public class Issue extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "building_id",nullable = false)
    private Building building;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reporter_id", nullable = false)
    private ReporterUser reporter;

    @Enumerated(EnumType.STRING)
    @Column(name = "area_type",nullable = false,length = 20)
    private AreaType areaType;

    @Enumerated(EnumType.STRING)
    @Column(name = "issue_type",nullable = false,length = 20)
    private IssueType issueType;

    @Enumerated(EnumType.STRING)
    @Column(name = "severity",nullable = false,length = 20)
    private Severity severity;

    @Column(name = "room",nullable = false,length = 80)
    private String room;

    @Column(name = "description",nullable = false,columnDefinition = "TEXT")
    private String description;

    @Column(name = "photo_url",length = 500)
    private String photoUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "status",nullable = false, length = 20)
    private IssueStatus status;

    @Column(name = "report_count",nullable = false)
    private Integer reportCount = 1;

    @Column(name = "validated",nullable = false)
    private Boolean validated = false;

    @Column(name = "escalated",nullable = false)
    private Boolean escalated = false;

    @Column(name = "sla_due_at",nullable = false)
    private Instant slaDueAt;

    @Column(name = "status_note")
    private String statusNote;

    @Column(name = "title",length = 255)
    private String title;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deleted_by")
    private StaffUser deletedBy;
}

