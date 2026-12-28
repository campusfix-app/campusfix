-- V11__add_must_change_password_to_reporter_users.sql
ALTER TABLE reporter_users
    ADD COLUMN must_change_password BOOLEAN NOT NULL DEFAULT FALSE;
