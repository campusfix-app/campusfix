-- V10__create_password_reset_tokens.sql
CREATE TABLE password_reset_tokens (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_type VARCHAR(20) NOT NULL,
    account_id BIGINT NOT NULL,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_password_reset_account_type
        CHECK (account_type IN ('REPORTER', 'STAFF'))
);

CREATE INDEX idx_password_reset_tokens_hash
    ON password_reset_tokens (token_hash);

CREATE INDEX idx_password_reset_tokens_expires_at
    ON password_reset_tokens (expires_at);

CREATE INDEX idx_password_reset_tokens_account
    ON password_reset_tokens (account_type, account_id);
