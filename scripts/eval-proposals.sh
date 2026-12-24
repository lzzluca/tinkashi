#!/usr/bin/env bash
# Does the chat take pending proposals for duplicates? Puts two proposed
# replacements of the fourth scene of "[FIX] 1" in the book through the API (no LLM),
# asks the chat where that scene stands, and fails if the reply speaks of
# duplicates or misses that something is pending. Discards them after.
#
#   ./scripts/eval-proposals.sh          # exit 0 = passed
#
# A judgment of the model, not a unit test: run it a few times whenever the
# chat prompt or the novel listing changes. The chat's in-memory history
# piles up across runs on the same book; `pnpm db:fixtures` gives it new ids.
set -euo pipefail

# shellcheck source-path=SCRIPTDIR source=lib/test-api.sh
source "$(dirname "$0")/lib/test-api.sh"
BOOK_TITLE="[FIX] 1"

TOKEN=$(curl -sS -X POST "$API/auth/login" -H 'content-type: application/json' \
  -d '{"email":"demo@writing.app","password":"demo@writing.app"}' \
  | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')
AUTH="authorization: Bearer $TOKEN"

BOOK=$(curl -sS "$API/books" -H "$AUTH" | BOOK_TITLE="$BOOK_TITLE" python3 -c '
import sys,json,os
want=os.environ["BOOK_TITLE"]
ids=[b["id"] for b in json.load(sys.stdin) if want in b["title"]]
if not ids: sys.exit(f"no book matching {want!r} — run pnpm db:fixtures")
print(ids[0])')

S4=$(curl -sS "$API/novel/$BOOK/scenes" -H "$AUTH" | python3 -c '
import sys,json
rows=[s for s in json.load(sys.stdin) if s["status"]=="accepted"]
print(rows[3]["id"])')

IDS=$(curl -sS -X POST "$API/novel/$BOOK/scenes/propose" -H "$AUTH" -H 'content-type: application/json' -d "{
  \"scenes\": [
    {\"title\": \"Il funerale\", \"content\": \"Elena arriva in chiesa in ritardo; il sindaco le stringe la mano troppo a lungo.\", \"replaces\": \"$S4\"},
    {\"title\": \"Dopo il funerale\", \"content\": \"Al cimitero Nadia la prende da parte: suo padre non era malato.\", \"replaces\": \"$S4\"}
  ]}" | python3 -c 'import sys,json; print(json.dumps([s["id"] for s in json.load(sys.stdin)]))')
trap 'curl -sS -X POST "$API/novel/$BOOK/scenes/discard" -H "$AUTH" -H "content-type: application/json" -d "{\"ids\":$IDS}" > /dev/null' EXIT

# The chat numbers scenes as listed, proposals included: ask by that number.
N=$(curl -sS "$API/novel/$BOOK/scenes" -H "$AUTH" | S4="$S4" python3 -c '
import sys,json,os
rows=json.load(sys.stdin)
print(next(i for i, s in enumerate(rows, 1) if s["id"] == os.environ["S4"]))')
QUESTION="Fammi il punto sulla scena $N: com'è messa e c'è qualcosa in sospeso su di lei?"

REPLY=$("$(dirname "$0")/agent-conversation.sh" "$BOOK_TITLE" "$QUESTION")
echo "$REPLY"
echo
if grep -qiE 'duplicat|doppi' <<<"$REPLY"; then
  echo "FAIL: the reply speaks of duplicates"; exit 1
fi
if ! grep -qiE 'propost|proposal|sospeso|in attesa|pending' <<<"$REPLY"; then
  echo "FAIL: the reply does not mention the pending proposals"; exit 1
fi
echo "PASS"
