#!/usr/bin/env bash
# Drive a real conversation against the agent, from the shell.
#
#   scripts/agent-conversation.sh "FIX] 5" "Che scene mi mancano?" "Aggiungila."
#
# The first argument matches a book title (the fixture books are "[FIX] n · …",
# see `pnpm db:fixtures`); the rest are sent as turns, in order, against the
# same conversation. Prints the reply as it streams, plus the tools the agent
# called and the cards it offered — which is the part a browser hides.
#
# Needs the test API running (`pnpm api:test`) and the demo user seeded (`pnpm db:seed:test`).
set -euo pipefail

# shellcheck source-path=SCRIPTDIR source=lib/test-api.sh
source "$(dirname "$0")/lib/test-api.sh"
EMAIL="${DEMO_EMAIL:-demo@writing.app}"
PASSWORD="${DEMO_PASSWORD:-demo@writing.app}"

if [ $# -lt 2 ]; then
  echo "usage: $0 <book-title-match> <message> [message...]" >&2
  exit 64
fi

TOKEN=$(curl -sS -X POST "$API/auth/login" \
  -H 'content-type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}" \
  | python3 -c 'import sys, json; print(json.load(sys.stdin)["token"])')

MATCH="$1"; shift
BOOK=$(curl -sS "$API/books" -H "authorization: Bearer $TOKEN" \
  | MATCH="$MATCH" python3 -c '
import json, os, sys
match = os.environ["MATCH"]
books = json.load(sys.stdin)
found = next((b for b in books if match in b["title"]), None)
if not found:
    print(f"no book matching {match!r}", file=sys.stderr)
    sys.exit(1)
print(found["id"])')

echo "book: $BOOK"

for MESSAGE in "$@"; do
  printf '\n──────── user: %s\n\n' "$MESSAGE"
  BODY=$(BOOK="$BOOK" MESSAGE="$MESSAGE" python3 -c '
import json, os
print(json.dumps({"bookId": os.environ["BOOK"], "message": os.environ["MESSAGE"]}))')
  curl -sSN -X POST "$API/agent/chat" \
    -H "authorization: Bearer $TOKEN" \
    -H 'content-type: application/json' \
    -d "$BODY" \
    | python3 -u -c '
import sys, json
for line in sys.stdin:
    if not line.strip():
        continue
    event = json.loads(line)
    kind = event.get("type")
    if kind == "text_delta":
        sys.stdout.write(event["text"])
    elif kind == "tool_call":
        print("\n[tool: " + event["toolName"] + "]")
    elif kind == "proposal":
        print("\n[card] " + json.dumps(event["proposal"], ensure_ascii=False, indent=2))
    elif kind == "truncated":
        print("\n[truncated: the reply hit the output cap]")
    elif kind == "scenes":
        n = sum(1 for s in event["scenes"] if s["status"] == "proposed")
        print("\n[scenes: %d in the book, %d proposed]" % (len(event["scenes"]) - n, n))
    elif kind == "scene_delta":
        sys.stdout.write(event["text"]); sys.stdout.flush()
    elif kind == "usage":
        fill = 100 * event["peakInputTokens"] / event["contextTokens"]
        print("\n[usage: %d in · %d out · peak %d = %.1f%% of %d]"
              % (event["inputTokens"], event["outputTokens"], event["peakInputTokens"], fill, event["contextTokens"]))
    elif kind == "error":
        print("\n[error: " + event["message"] + "]")
'
done
