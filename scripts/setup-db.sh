#!/usr/bin/env bash
# Creates the local development database, role, and privileges.
# Idempotent: safe to run multiple times.
set -euo pipefail

DB_NAME="ink_dev"
DB_USER="ink_dev"
DB_PASSWORD="ink_dev"

# Locate psql: PATH first, then the Homebrew keg for the current version.
PSQL=""
if command -v psql >/dev/null 2>&1; then
  PSQL="psql"
else
  for candidate in /opt/homebrew/opt/postgresql@*/bin/psql /opt/homebrew/opt/postgres/bin/psql; do
    if [ -x "$candidate" ]; then
      PSQL="$candidate"
      break
    fi
  done
fi

if [ -z "$PSQL" ]; then
  echo "ERROR: psql not found. Install PostgreSQL (e.g. 'brew install postgresql@18')." >&2
  exit 1
fi

echo "Using: $PSQL ($("$PSQL" --version))"

# Create the role if it does not exist.
if ! "$PSQL" -d postgres -tAc "SELECT 1 FROM pg_roles WHERE rolname = '${DB_USER}'" | grep -q 1; then
  "$PSQL" -d postgres -c "CREATE ROLE ${DB_USER} WITH LOGIN PASSWORD '${DB_PASSWORD}'"
fi

# Create the database if it does not exist.
if ! "$PSQL" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'" | grep -q 1; then
  "$PSQL" -d postgres -c "CREATE DATABASE ${DB_NAME} OWNER ${DB_USER}"
fi

# Ensure ownership and privileges (idempotent).
"$PSQL" -d postgres -c "ALTER DATABASE ${DB_NAME} OWNER TO ${DB_USER}" >/dev/null
"$PSQL" -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER}" >/dev/null
"$PSQL" -d "${DB_NAME}" -c "GRANT ALL ON SCHEMA public TO ${DB_USER}" >/dev/null

echo ""
echo "Done. Connection string:"
echo "  postgres://${DB_USER}:${DB_PASSWORD}@localhost:5432/${DB_NAME}"
echo ""
echo "Next: pnpm db:migrate && pnpm db:seed"
