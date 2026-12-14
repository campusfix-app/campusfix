-- V2__create_staff_users_table.sql
CREATE TABLE staff_users (
                             id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                             employee_id VARCHAR(30) NOT NULL UNIQUE,
                             full_name VARCHAR(120) NOT NULL,
                             email VARCHAR(150) NOT NULL UNIQUE,
                             password_hash VARCHAR(255) NOT NULL,
                             phone VARCHAR(25),
                             role VARCHAR(30) NOT NULL,
                             specialty VARCHAR(50),
                             is_active BOOLEAN NOT NULL DEFAULT TRUE,
                             created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                             updated_at TIMESTAMPTZ ,

                             CONSTRAINT chk_staff_users_role
                                 CHECK (role IN ('ADMIN', 'DISPATCHER', 'TECHNICIAN')),
                             CONSTRAINT chk_staff_users_specialty
                                 CHECK (specialty IS NULL OR specialty IN ('ELECTRICAL', 'PLUMBING', 'HVAC', 'IT', 'CARPENTRY', 'GENERAL'))
);

CREATE INDEX idx_staff_users_role_active ON staff_users (role, is_active);