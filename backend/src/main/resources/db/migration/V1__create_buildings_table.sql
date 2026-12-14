-- V1__create_buildings_table.sql
CREATE TABLE buildings (
                           id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                           code VARCHAR(20) NOT NULL UNIQUE,
                           name VARCHAR(120) NOT NULL,
                           zone VARCHAR(60),
                           is_active BOOLEAN NOT NULL DEFAULT TRUE,
                           created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                           updated_at TIMESTAMPTZ
);

CREATE INDEX idx_buildings_zone_active ON buildings (zone, is_active);