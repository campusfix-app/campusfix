-- V5__create_issue_status_history_table.sql
CREATE TABLE issue_status_history (
                                      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                      issue_id BIGINT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
                                      old_status VARCHAR(20) NOT NULL,
                                      new_status VARCHAR(20) NOT NULL,
                                      note TEXT,
                                      changed_by_id BIGINT NOT NULL REFERENCES staff_users(id) ON DELETE RESTRICT,
                                      changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

                                      CONSTRAINT chk_history_old_status
                                          CHECK (old_status IN ('PENDING', 'IN_PROGRESS', 'RESOLVED')),
                                      CONSTRAINT chk_history_new_status
                                          CHECK (new_status IN ('PENDING', 'IN_PROGRESS', 'RESOLVED'))
);

CREATE INDEX idx_issue_status_history_issue_changed
    ON issue_status_history (issue_id, changed_at DESC);