#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

set -a
source .env
set +a

docker compose up -d

until docker exec campusfix-db pg_isready -U "${POSTGRES_USER:-campusfix_user}" -d "${POSTGRES_DB:-campusfix}" >/dev/null 2>&1; do
  sleep 1
done

exec ./mvnw spring-boot:run
