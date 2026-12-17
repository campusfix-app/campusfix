-- V9__split_staff_full_name.sql
ALTER TABLE staff_users
    ADD COLUMN first_name VARCHAR(60),
    ADD COLUMN last_name VARCHAR(60);

UPDATE staff_users
SET
    first_name = COALESCE(NULLIF(split_part(TRIM(full_name), ' ', 1), ''), 'Staff'),
    last_name = NULLIF(TRIM(SUBSTRING(TRIM(full_name) FROM POSITION(' ' IN TRIM(full_name)))), '');

ALTER TABLE staff_users
    ALTER COLUMN first_name SET NOT NULL;

ALTER TABLE staff_users
    DROP COLUMN full_name;