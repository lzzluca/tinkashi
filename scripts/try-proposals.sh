#!/usr/bin/env bash
# Exercises proposals through the API, without the LLM: a new scene, an edit
# of scene 2, a split of scene 4 into two — then discards the new one, accepts
# the edit and the split, and prints the timeline at each step.
#
#   ./scripts/try-proposals.sh            # on "[FIX] 1"
#
# Re-runnable: `pnpm db:fixtures` rebuilds the books it touches.
set -euo pipefail

# shellcheck source-path=SCRIPTDIR source=lib/test-api.sh
source "$(dirname "$0")/lib/test-api.sh"
BOOK_TITLE=${1:-"[FIX] 1"}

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

show() {
  curl -sS "$API/novel/$BOOK/scenes" -H "$AUTH" | python3 -c '
import sys, json
rows = json.load(sys.stdin)
titles = {s["id"]: s["title"] for s in rows}
print(" #  chr  status    category        title                          content")
for i, s in enumerate(rows, 1):
    st = "PROPOSED" if s["status"] == "proposed" else "accepted"
    rep = (" → replaces " + titles.get(s["replaces"], "?")) if s["replaces"] else ""
    print("%2d  %3d  %-9s %-15s %-30s %s%s" % (i, s["chronologicalOrder"], st, s["category"], s["title"][:30], s["content"][:28].replace("\n"," "), rep))'
}

scene_id() { # by narrative number among accepted scenes
  curl -sS "$API/novel/$BOOK/scenes" -H "$AUTH" | N="$1" python3 -c '
import sys,json,os
rows=[s for s in json.load(sys.stdin) if s["status"]=="accepted"]
print(rows[int(os.environ["N"])-1]["id"])'
}

echo "== before"; show
S2=$(scene_id 2); S4=$(scene_id 4)

echo; echo "== propose: a new scene after 2, an edit of 2, a split of 4 into two"
PROPOSED=$(curl -sS -X POST "$API/novel/$BOOK/scenes/propose" -H "$AUTH" -H 'content-type: application/json' -d "{
  \"scenes\": [
    {\"title\": \"NEW after 2\", \"content\": \"A brand new scene.\", \"category\": \"clue\", \"afterSceneId\": \"$S2\"},
    {\"title\": \"EDIT of 2\", \"content\": \"Scene 2, rewritten as prose.\", \"replaces\": \"$S2\"},
    {\"title\": \"SPLIT 4a\", \"content\": \"First half of 4.\", \"replaces\": \"$S4\"},
    {\"title\": \"SPLIT 4b\", \"content\": \"Second half of 4.\", \"replaces\": \"$S4\"}
  ]}")
echo "$PROPOSED" | python3 -c 'import sys,json; d=json.load(sys.stdin); print(len(d), "proposals:", [s["title"] for s in d])'
show
read -r -a IDS < <(echo "$PROPOSED" | python3 -c 'import sys,json; print(" ".join(s["id"] for s in json.load(sys.stdin)))')

echo; echo "== discard the new one"
curl -sS -X POST "$API/novel/$BOOK/scenes/discard" -H "$AUTH" -H 'content-type: application/json' -d "{\"ids\":[\"${IDS[0]}\"]}" > /dev/null
show

echo; echo "== accept the edit and the split"
curl -sS -X POST "$API/novel/$BOOK/scenes/accept" -H "$AUTH" -H 'content-type: application/json' -d "{\"ids\":[\"${IDS[1]}\",\"${IDS[2]}\",\"${IDS[3]}\"]}" > /dev/null
show
echo; echo "scene 2 keeps its id after the edit: $([ "$(scene_id 2)" = "$S2" ] && echo yes || echo NO)"
