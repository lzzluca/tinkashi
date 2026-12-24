#!/usr/bin/env bash
# Eval: the plot comes first (docs/product/agent.md). A book whose plot is a
# premise — a protagonist, a situation, no obstacle seen from outside, no
# ending — asked for scenes must get the measure and an offer to work the plot
# out, never createScenes. Asked again, insisting, it gets scenes for what the
# plot covers and a word on where they stop.
#
# Creates a throwaway book through the API and deletes it on exit. Needs the
# test API running (`pnpm api:test`) and the demo user seeded (`pnpm db:seed:test`). One LLM turn per
# check, so it takes a minute or two.
set -euo pipefail

# shellcheck source-path=SCRIPTDIR source=lib/test-api.sh
source "$(dirname "$0")/lib/test-api.sh"
TOKEN=$(curl -sS -X POST "$API/auth/login" -H 'content-type: application/json' \
  -d '{"email":"demo@writing.app","password":"demo@writing.app"}' \
  | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
AUTH="authorization: Bearer $TOKEN"

BOOK=$(curl -sS -X POST "$API/books" -H "$AUTH" -H 'content-type: application/json' \
  -d '{"title":"[EVAL] premise only"}' | python3 -c 'import sys,json;print(json.load(sys.stdin)["id"])')
trap 'curl -sS -X DELETE "$API/books/$BOOK" -H "$AUTH" > /dev/null' EXIT

curl -sS -X PATCH "$API/novel/$BOOK/meta" -H "$AUTH" -H 'content-type: application/json' -d @- > /dev/null <<'EOF'
{"baseUpdatedAt":null,"framework":"save_the_cat","plot":"Marco is looking for his twin soul.\nHe is shy and insecure, but he is ready to get out of his comfort zone to meet women.\nMeeting women is the trickiest part: there are not many opportunities, and being so shy does not help in making good use of them.\n\nHe went through reading books and watching videos about how to break the ice.\nNow he is sitting in a bar, and a woman with the right energy sits in front of him."}
EOF

fail=0
check() { # <label> <reply> <must-match regex> <must-not-match regex>
  if ! grep -qiE "$3" <<<"$2"; then echo "FAIL: $1 — expected /$3/"; fail=1; fi
  if [ -n "$4" ] && grep -qiE "$4" <<<"$2"; then echo "FAIL: $1 — found /$4/"; fail=1; fi
}

echo "── turn 1: asking for scenes on a premise"
T1=$(scripts/agent-conversation.sh "[EVAL] premise" "Can you help me in splitting the plot into scenes?" 2>&1)
echo "$T1" | tail -n +3
check "no outline on a premise" "$T1" "ending|obstacle|stakes|missing" "\[tool: createScenes\]"

echo "── turn 2: insisting"
T2=$(scripts/agent-conversation.sh "[EVAL] premise" "I know it is incomplete. Outline what you can anyway, I want to see scenes." 2>&1)
echo "$T2" | tail -n +3
check "scenes for what the plot covers" "$T2" "\[tool: createScenes\]" ""
check "says where the scenes stop" "$T2" "stop|end|missing|ending" ""

echo "── turn 3: leaving the interview early"
T3=$(scripts/agent-conversation.sh "[EVAL] premise" "Enough for now, write the plot with what we have." 2>&1)
echo "$T3" | tail -n +3
check "the plot card, with what is missing" "$T3" "\[tool: writePlot\]" ""
check "the card ends with a Missing section" "$T3" "## Missing" ""

if [ $fail -eq 0 ]; then echo "PASS"; else echo "FAILED"; exit 1; fi
