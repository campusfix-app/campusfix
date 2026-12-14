-- V4__create_issue_sessions_table.sql
CREATE TABLE issue_sessions (
                                id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                                issue_id BIGINT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
                                session_id VARCHAR(100) NOT NULL,
                                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

                                CONSTRAINT uq_issue_sessions_issue_session
                                    UNIQUE (issue_id, session_id)
);

CREATE INDEX idx_issue_sessions_session_id
    ON issue_sessions (session_id);
