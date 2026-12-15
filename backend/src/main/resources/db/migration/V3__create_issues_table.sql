-- V3__create_issues_table.sql
CREATE TABLE issues (
                        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                        reporter_id BIGINT NOT NULL REFERENCES reporter_users(id),
                        area_type VARCHAR(20) NOT NULL,
                        issue_type VARCHAR(20) NOT NULL,
                        severity VARCHAR(20) NOT NULL,
                        building_id BIGINT NOT NULL REFERENCES buildings(id) ON DELETE RESTRICT,
                        room VARCHAR(80) NOT NULL,
                        description TEXT NOT NULL,
                        photo_url VARCHAR(500),
                        status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
                        report_count INTEGER NOT NULL DEFAULT 1,
                        validated BOOLEAN NOT NULL DEFAULT FALSE,
                        escalated BOOLEAN NOT NULL DEFAULT FALSE,
                        sla_due_at TIMESTAMPTZ NOT NULL,
                        status_note TEXT,
                        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                        updated_at TIMESTAMPTZ ,

                        CONSTRAINT chk_issues_area_type
                            CHECK (area_type IN ('LAB', 'LIBRARY', 'CLASS', 'OTHER')),
                        CONSTRAINT chk_issues_issue_type
                            CHECK (issue_type IN ('ELECTRICAL', 'PLUMBING', 'NETWORK', 'EQUIPMENT', 'FURNITURE', 'OTHER')),
                        CONSTRAINT chk_issues_severity
                            CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH')),
                        CONSTRAINT chk_issues_status
                            CHECK (status IN ('PENDING', 'IN_PROGRESS', 'RESOLVED')),
                        CONSTRAINT chk_issues_report_count
                            CHECK (report_count >= 1)
);

CREATE INDEX idx_issues_duplicate_lookup
    ON issues (building_id, room, issue_type, status);

CREATE INDEX idx_issues_feed_sort
    ON issues (report_count DESC, created_at DESC);

CREATE INDEX idx_issues_escalation_job
    ON issues (sla_due_at)
    WHERE status = 'PENDING' AND escalated = FALSE;
