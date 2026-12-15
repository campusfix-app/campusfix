CREATE TABLE issue_me_too (
                              id BIGSERIAL PRIMARY KEY,
                              issue_id BIGINT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
                              reporter_user_id BIGINT NOT NULL REFERENCES reporter_users(id) ON DELETE CASCADE,
                              created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                              CONSTRAINT uq_issue_me_too UNIQUE (issue_id, reporter_user_id)
);