CREATE TABLE issue_votes (
                             id BIGSERIAL PRIMARY KEY,
                             issue_id BIGINT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
                             reporter_id BIGINT NOT NULL REFERENCES reporter_users(id) ON DELETE CASCADE,
                             created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                             updated_at TIMESTAMPTZ,
                             CONSTRAINT uq_issue_votes_issue_user UNIQUE (issue_id, reporter_id)
);