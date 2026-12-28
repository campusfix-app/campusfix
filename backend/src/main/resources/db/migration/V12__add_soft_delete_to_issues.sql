-- V12__add_soft_delete_to_issues.sql
ALTER TABLE issues
    ADD COLUMN deleted_at TIMESTAMPTZ,
    ADD COLUMN deleted_by BIGINT REFERENCES staff_users(id);

CREATE INDEX idx_issues_deleted_at
    ON issues (deleted_at);
