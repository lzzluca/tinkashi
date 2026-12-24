#!/usr/bin/env bash
# The security headers of a live address, against what pitch 07 agreed: one
# line per header, pass or fail, exit 1 on any fail. It only reads: one GET,
# redirects not followed, so give it the address that serves the page.
#
#   scripts/check-headers.sh https://app.tinkashi.com
set -uo pipefail

URL="${1:?usage: scripts/check-headers.sh <url>}"
MIN_HSTS_SECONDS=15552000 # 180 days

if ! HEADERS=$(curl -sS --max-time 10 -o /dev/null -D - "$URL"); then
  echo "FAIL  no answer from $URL" >&2
  exit 1
fi

# The value of a response header, one line per occurrence.
header() {
  grep -i "^$1:" <<<"$HEADERS" | sed 's/^[^:]*:[[:space:]]*//' | tr -d '\r'
}

# The sources of a directive of the policy, empty when it is not there.
directive() {
  tr ';' '\n' <<<"$CSP" | awk -v name="$1" 'tolower($1) == name { $1 = ""; sub(/^ +/, ""); print }'
}

FAILED=0
pass() { echo "PASS  $1"; }
fail() {
  echo "FAIL  $1"
  FAILED=1
}

CSP=$(header content-security-policy | paste -sd ';' -)
if [[ -z "$CSP" ]]; then
  fail "Content-Security-Policy: missing"
else
  pass "Content-Security-Policy: present"

  # What scripts obey: script-src, or default-src when there is none.
  SCRIPTS=$(directive script-src)
  [[ -n "$SCRIPTS" ]] || SCRIPTS=$(directive default-src)
  WEAK=$(grep -oiE "'unsafe-(inline|eval)'" <<<"$SCRIPTS$(directive script-src-elem)$(directive script-src-attr)" | sort -u | paste -sd ' ' -)
  if [[ -z "$SCRIPTS" ]]; then
    fail "Content-Security-Policy: no script-src and no default-src, scripts are not restricted"
  elif [[ -n "$WEAK" ]]; then
    fail "Content-Security-Policy: scripts allow $WEAK"
  else
    pass "Content-Security-Policy: scripts without 'unsafe-inline' and 'unsafe-eval'"
  fi

  if [[ "$(directive frame-ancestors)" == "'none'" ]]; then
    pass "Content-Security-Policy: frame-ancestors 'none'"
  else
    fail "Content-Security-Policy: frame-ancestors is not 'none'"
  fi
fi

HSTS=$(header strict-transport-security | head -n 1)
MAX_AGE=$(grep -oiE 'max-age=[0-9]+' <<<"$HSTS" | head -n 1 | cut -d= -f2)
if [[ -z "$HSTS" ]]; then
  fail "Strict-Transport-Security: missing"
elif [[ -z "$MAX_AGE" || "$MAX_AGE" -lt "$MIN_HSTS_SECONDS" ]]; then
  fail "Strict-Transport-Security: max-age under 180 days ($HSTS)"
else
  pass "Strict-Transport-Security: max-age $MAX_AGE"
fi

NOSNIFF=$(header x-content-type-options | head -n 1)
if [[ "${NOSNIFF,,}" == "nosniff" ]]; then
  pass "X-Content-Type-Options: nosniff"
else
  fail "X-Content-Type-Options: ${NOSNIFF:-missing}"
fi

REFERRER=$(header referrer-policy | head -n 1)
if [[ -n "$REFERRER" ]]; then
  pass "Referrer-Policy: $REFERRER"
else
  fail "Referrer-Policy: missing"
fi

exit "$FAILED"
