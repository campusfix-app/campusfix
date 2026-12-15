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



