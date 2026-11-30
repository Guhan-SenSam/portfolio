#!/bin/sh
# Serves dist/ through wrangler dev (the local Cloudflare runtime) with wrangler.jsonc and checks clean URLs and the 404 page.
cd "$(dirname "$0")/.." || exit 1
HOST=${HOST:-127.0.0.1}
[ -f dist/index.html ] || { echo "check-hosting: dist/index.html missing; run the build first" >&2; exit 1; }
PORT=$(node -e 'const s=require("net").createServer();s.listen(0,"'$HOST'",()=>{console.log(s.address().port);s.close()})')
LOG=$(mktemp)
WRANGLER_SEND_METRICS=false npx wrangler dev --ip $HOST --port "$PORT" --show-interactive-dev-session=false >"$LOG" 2>&1 &
PID=$!
trap 'kill $PID 2>/dev/null; rm -f "$LOG" /tmp/hosting-body.$$' EXIT INT TERM
i=0
until curl -s -o /dev/null "http://$HOST:$PORT/"; do
  i=$((i+1)); [ $i -gt 150 ] && { echo "check-hosting: wrangler dev did not start" >&2; cat "$LOG" >&2; exit 1; }
  sleep 0.2
done
fail=0
status() { curl -s -o /tmp/hosting-body.$$ -w '%{http_code}' "http://$HOST:$PORT$1"; }
for p in / $(ls src/content/projects/*.md 2>/dev/null | sed 's|.*/||; s|\.md$||; s|^|/projects/|'); do
  c=$(status "$p")
  if [ "$c" = 200 ]; then echo "ok   200 $p"; else echo "FAIL $p: expected 200, got $c" >&2; fail=1; fi
done
if [ ! -f dist/404.html ]; then
  echo "FAIL dist/404.html does not exist: cannot assert the 404 page" >&2; fail=1
else
  want=$(sed -n 's:.*<title>\(.*\)</title>.*:\1:p' dist/404.html | head -1)
  for p in /nope /projects/nope; do
    c=$(status "$p")
    if [ "$c" != 404 ]; then echo "FAIL $p: expected 404, got $c" >&2; fail=1
    elif ! grep -qF -- "$want" /tmp/hosting-body.$$; then echo "FAIL $p: 404 status but body is not the 404 page (title '$want')" >&2; fail=1
    else echo "ok   404 $p (404 page served)"; fi
  done
fi
exit $fail
