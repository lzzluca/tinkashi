#!/usr/bin/env bash
# Splits a scene of a fixture book through the API and prints the timeline
# before and after, in both orders. Nothing here goes through the LLM.
#
#   ./scripts/try-split.sh                 # scene 4 of "[FIX] 1", into 3
#   ./scripts/try-split.sh "[FIX] 5" 2 2   # scene 2 of another book, into 2
#
# Re-runnable: `pnpm db:fixtures` rebuilds the books it touches.
set -euo pipefail

# shellcheck source-path=SCRIPTDIR source=lib/test-api.sh
source "$(dirname "$0")/lib/test-api.sh"
BOOK_TITLE=${1:-"[FIX] 1"}
SCENE_NUMBER=${2:-4}
PARTS=${3:-3}

TOKEN=$(curl -sS -X POST "$API/auth/login" -H 'content-type: application/json' \
  -d '{"email":"demo@writing.app","password":"demo@writing.app"}' \
  | python3 -c 'import sys,json;print(json.load(sys.stdin)["token"])')

BOOK=$(curl -sS "$API/books" -H "authorization: Bearer $TOKEN" \
  | BOOK_TITLE="$BOOK_TITLE" python3 -c '
import sys,json,os
want=os.environ["BOOK_TITLE"]
ids=[b["id"] for b in json.load(sys.stdin) if want in b["title"]]
if not ids: sys.exit(f"no book matching {want!r} — run pnpm db:fixtures")
print(ids[0])')

show() {
  curl -sS "$API/novel/$BOOK/scenes" -H "authorization: Bearer $TOKEN" | python3 -c '
import sys, json
rows = json.load(sys.stdin)
print(" #  chr  category        beat                       title")
for i, s in enumerate(rows, 1):
    beat = s["beat"] or "-"
    print("%2d  %3d  %-15s %-26s %s" % (i, s["chronologicalOrder"], s["category"], beat, s["title"]))'
}

echo "== before"; show

SCENE_ID=$(curl -sS "$API/novel/$BOOK/scenes" -H "authorization: Bearer $TOKEN" \
  | N=$SCENE_NUMBER python3 -c '
import sys,json,os
rows=json.load(sys.stdin)
print(rows[int(os.environ["N"])-1]["id"])')

BODY=$(PARTS=$PARTS N=$SCENE_NUMBER python3 -c '
import json,os
n=int(os.environ["PARTS"]); s=os.environ["N"]
print(json.dumps({"scenes":[{"title":f"Split {s}.{i+1}","content":f"Part {i+1} of what scene {s} used to hold."} for i in range(n)]}))')

echo; echo "== splitting scene $SCENE_NUMBER into $PARTS"
curl -sS -o /dev/null -w 'HTTP %{http_code}\n' \
  -X POST "$API/novel/$BOOK/scenes/$SCENE_ID/split" \
  -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' -d "$BODY"

echo; echo "== after"; show
echo
echo "The children sit where the mother was in BOTH orders, keep her category"
echo "and beat, and she is gone. Restore with: pnpm db:fixtures"
