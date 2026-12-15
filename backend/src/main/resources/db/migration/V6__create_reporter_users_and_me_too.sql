CREATE TABLE reporter_users (
                                id BIGSERIAL PRIMARY KEY,
                                username VARCHAR(100) NOT NULL UNIQUE,
                                password_hash VARCHAR(255) NOT NULL,
                                first_name VARCHAR(225) NOT NULL,
                                last_name VARCHAR(225),
                                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                                updated_at TIMESTAMPTZ
);

ALTER TABLE issues
    ADD COLUMN reporter_user_id BIGINT REFERENCES reporter_users(id);

CREATE TABLE issue_me_too (
                              id BIGSERIAL PRIMARY KEY,
                              issue_id BIGINT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
                              reporter_user_id BIGINT NOT NULL REFERENCES reporter_users(id) ON DELETE CASCADE,
                              created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                              CONSTRAINT uq_issue_me_too UNIQUE (issue_id, reporter_user_id)
);