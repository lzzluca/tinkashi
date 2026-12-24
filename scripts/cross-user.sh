#!/usr/bin/env bash
# A second user must see nothing of the demo user's book: not the book, not
# its scenes, notes, characters, chat, provider key, trial. Registers a throwaway user and hits
# every book-scoped endpoint with the demo user's ids, expecting 404 from
# each one (ownership is checked after validation, so every body is valid).
#
#   scripts/cross-user.sh
#
# Needs the test API running (`pnpm api:test`) and the demo user seeded (`pnpm db:seed:test`). The
# throwaway user stays in the database; delete it by email when it bothers.
set -uo pipefail

# shellcheck source-path=SCRIPTDIR source=lib/test-api.sh
source "$(dirname "$0")/lib/test-api.sh"
EMAIL="${DEMO_EMAIL:-demo@writing.app}"
PASSWORD="${DEMO_PASSWORD:-demo@writing.app}"

json_field() { python3 -c "import sys, json; print(json.load(sys.stdin)$1)"; }

login() {
  curl -sS -X POST "$API/auth/$1" -H 'content-type: application/json' \
    -d "{\"email\":\"$2\",\"password\":\"$3\"}" | json_field '["token"]'
}

DEMO=$(login login "$EMAIL" "$PASSWORD")
INTRUDER=$(login register "intruder-$(date +%s)@writing.app" "intruder-password-123")

# The percentage an account has used of its trial; empty when it is on none.
trial_of() {
  curl -sS "$API/agent/model" -H "authorization: Bearer $1" \
    | python3 -c 'import sys, json; t = json.load(sys.stdin)["trial"]; print("" if t is None else t["percentUsed"])'
}
# Where the demo user's trial stands before the intruder asks for anything.
DEMO_TRIAL=$(trial_of "$DEMO")

# The demo user's ids: the first book with a scene, a note and a character
# (the fixture books have all three), and one of each.
as_demo() { curl -sS "$API/novel/$1/$2" -H "authorization: Bearer $DEMO" | json_field '[0]["id"]' 2>/dev/null; }
for BOOK in $(curl -sS "$API/books" -H "authorization: Bearer $DEMO" | python3 -c 'import sys, json; print(*(b["id"] for b in json.load(sys.stdin)))'); do
  SCENE=$(as_demo "$BOOK" scenes); NOTE=$(as_demo "$BOOK" notes); CHARACTER=$(as_demo "$BOOK" characters)
  [ -n "$SCENE" ] && [ -n "$NOTE" ] && [ -n "$CHARACTER" ] && break
done
if [ -z "$SCENE" ] || [ -z "$NOTE" ] || [ -z "$CHARACTER" ]; then
  echo "no demo book with a scene, a note and a character: run pnpm db:fixtures" >&2; exit 1
fi
echo "demo book $BOOK · scene $SCENE · note $NOTE · character $CHARACTER"

failures=0
# expect <method> <path> [body]: the intruder's request must get a 404.
expect() {
  local method=$1 path=$2 body=${3:-}
  local args=(-sS -o /dev/null -w '%{http_code}' -X "$method" "$API$path" -H "authorization: Bearer $INTRUDER")
  [ -n "$body" ] && args+=(-H 'content-type: application/json' -d "$body")
  local status
  status=$(curl "${args[@]}")
  if [ "$status" = "404" ]; then
    printf '  ok   %-6s %s\n' "$method" "$path"
  else
    printf 'FAIL %s %-6s %s\n' "$status" "$method" "$path"
    failures=$((failures + 1))
  fi
}

N="/novel/$BOOK"
expect PATCH  "/books/$BOOK" '{"title":"stolen"}'
expect DELETE "/books/$BOOK"
expect GET    "$N/meta"
expect PATCH  "$N/meta" '{"baseUpdatedAt":"x","plot":"stolen"}'
expect PATCH  "$N/meta" '{"baseUpdatedAt":"x","instructions":"stolen"}'
expect GET    "$N/characters"
expect POST   "$N/characters" '{"name":"intruder"}'
expect PATCH  "$N/characters/$CHARACTER" '{"baseUpdatedAt":"x","name":"stolen"}'
expect DELETE "$N/characters/$CHARACTER"
expect POST   "$N/characters/reorder" "{\"ids\":[\"$CHARACTER\"]}"
expect GET    "$N/notes"
expect POST   "$N/notes" '{"title":"intruder","content":""}'
expect PATCH  "$N/notes/$NOTE" '{"baseUpdatedAt":"x","title":"stolen"}'
expect DELETE "$N/notes/$NOTE"
expect POST   "$N/notes/reorder" "{\"ids\":[\"$NOTE\"]}"
expect GET    "$N/scenes"
expect GET    "$N/scenes/search?q=the"
expect POST   "$N/scenes" '{"title":"intruder"}'
expect PATCH  "$N/scenes/$SCENE" '{"baseUpdatedAt":"x","title":"stolen"}'
expect DELETE "$N/scenes/$SCENE"
expect POST   "$N/scenes/$SCENE/split" '{"scenes":[{"title":"a","content":"a"},{"title":"b","content":"b"}]}'
expect POST   "$N/scenes/propose" '{"scenes":[{"title":"intruder"}]}'
expect POST   "$N/scenes/accept" "{\"ids\":[\"$SCENE\"]}"
expect POST   "$N/scenes/discard" "{\"ids\":[\"$SCENE\"]}"
expect POST   "$N/scenes/reorder" "{\"ids\":[\"$SCENE\"]}"
expect POST   "$N/scenes/$SCENE/move" '{"chapterId":null,"afterSceneId":null}'
expect GET    "$N/chapters"
expect POST   "$N/chapters" "{\"fromSceneId\":\"$SCENE\"}"
expect POST   "/agent/chat" "{\"bookId\":\"$BOOK\",\"message\":\"hi\"}"
expect GET    "/agent/history?bookId=$BOOK"
expect DELETE "/agent/history?bookId=$BOOK"
expect PATCH  "/agent/history/$BOOK/proposals/c1" "{\"bookId\":\"$BOOK\",\"state\":\"applied\"}"
expect POST   "/agent/stop" "{\"bookId\":\"$BOOK\"}"

# The provider key (Settings › Model) has no id to aim at: every route acts on
# the caller's own row. So the proof is by effect: the intruder reads nothing
# of the demo user's key, and their delete leaves it where it is. It needs a
# key saved for the demo user, which takes a real one (the save checks it with
# the provider): without it the two checks are skipped, and said so.
as_user() { curl -sS -X "$1" "$API/model" -H "authorization: Bearer $2"; }
saved_of() { as_user GET "$1" | python3 -c 'import sys, json; s = json.load(sys.stdin)["saved"]; print(s["keyLast4"] if s else "")'; }
DEMO_KEY=$(saved_of "$DEMO")
if [ -z "$DEMO_KEY" ]; then
  echo "  SKIP GET/DELETE /model: the demo user has no saved key (save one in Settings › Model on the test API)"
else
  if [ -n "$(saved_of "$INTRUDER")" ]; then
    echo "FAIL GET    /model shows the intruder a saved key"; failures=$((failures + 1))
  else
    echo "  ok   GET    /model shows the intruder no key"
  fi
  as_user DELETE "$INTRUDER" > /dev/null
  if [ "$(saved_of "$DEMO")" = "$DEMO_KEY" ]; then
    echo "  ok   DELETE /model leaves the demo user's key"
  else
    echo "FAIL DELETE /model by the intruder removed the demo user's key"; failures=$((failures + 1))
  fi
fi
# A provider address in the body is refused before anything is called.
status=$(curl -sS -o /dev/null -w '%{http_code}' -X PUT "$API/model" -H "authorization: Bearer $INTRUDER" -H 'content-type: application/json' \
  -d '{"provider":"deepseek","chatModel":"deepseek-flash","apiKey":"not-a-real-key-0123456789","baseUrl":"http://169.254.169.254/"}')
if [ "$status" = "400" ]; then
  echo "  ok   PUT    /model refuses a base URL"
else
  echo "FAIL $status PUT    /model with a base URL"; failures=$((failures + 1))
fi

# The trial (pitch 12) has no id to aim at either: every call is counted on the
# caller's own row, and a turn is only ever opened on a book the caller owns
# (the 404 on POST /agent/chat above, answered before any model is called).
# So: the intruder, a new account, reads a trial of their own with nothing
# spent, whatever the demo user has spent of theirs; and after everything the
# intruder asked, the demo user's stands where it stood. Without a trial on
# this API (TRIAL_API_KEY unset) the two checks are skipped, and said so.
INTRUDER_TRIAL=$(trial_of "$INTRUDER")
if [ -z "$INTRUDER_TRIAL" ]; then
  echo "  SKIP GET    /agent/model trial: this API offers no trial (start it with TRIAL_API_KEY set)"
else
  if [ "$INTRUDER_TRIAL" = "0" ]; then
    echo "  ok   GET    /agent/model shows the intruder their own trial, unspent (the demo user's: ${DEMO_TRIAL:-none}% used)"
  else
    echo "FAIL GET    /agent/model shows the intruder a trial $INTRUDER_TRIAL% used"; failures=$((failures + 1))
  fi
  if [ "$(trial_of "$DEMO")" = "$DEMO_TRIAL" ]; then
    echo "  ok   the demo user's trial is where it was: nothing the intruder asked was spent on it"
  else
    echo "FAIL the demo user's trial moved from ${DEMO_TRIAL:-none}% to $(trial_of "$DEMO")%"; failures=$((failures + 1))
  fi
fi

# The intruder's own list must not include the demo book.
if curl -sS "$API/books" -H "authorization: Bearer $INTRUDER" | grep -q "$BOOK"; then
  echo "FAIL the demo book is listed for the intruder"; failures=$((failures + 1))
else
  echo "  ok   GET    /books does not list it"
fi

echo
if [ "$failures" = 0 ]; then echo "all closed"; else echo "$failures open"; exit 1; fi
