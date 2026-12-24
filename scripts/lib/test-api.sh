# shellcheck shell=bash
# Sourced by every script that writes data: sets API and refuses to go on
# unless that API runs on the test database.
#
# The address is no proof — the public instance also listens on localhost — so
# the API itself is asked: only one started on ink_test answers
# `"database":"test"` on /health. Start it with `pnpm api:test` (port 4100).
API="${API:-http://localhost:4100/api}"

if ! curl -sS --max-time 5 "${API%/api}/health" | grep -q '"database":"test"'; then
  echo "refusing to run: ${API%/api} is not an API on the test database." >&2
  echo "start one with: pnpm api:test   (then pnpm db:seed:test && pnpm db:fixtures)" >&2
  exit 1
fi
