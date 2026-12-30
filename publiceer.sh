#!/bin/bash
# Bouwt de linkpagina, pusht naar GitHub en meet de live pagina na.
# Gebruik: ./publiceer.sh [--als-nieuw]   (--als-nieuw: alleen publiceren als er iets veranderd is)
set -euo pipefail
cd "$(dirname "$0")"
SLOT=.git/publiceer.slot
for i in $(seq 1 30); do
  mkdir "$SLOT" 2>/dev/null && break
  [ -n "$(find "$SLOT" -maxdepth 0 -mmin +20 2>/dev/null)" ] && rmdir "$SLOT" 2>/dev/null && continue
  [ "$i" = 30 ] && { echo "FOUT: er loopt al een publicatie"; exit 1; }
  sleep 10
done
trap 'rmdir "$SLOT" 2>/dev/null || true' EXIT
node bibliotheek.mjs || echo "LET OP: bibliotheek niet ververst, de vorige gegevens blijven staan"
node gidsen.mjs
node bouw.mjs
if [ "${1:-}" = "--als-nieuw" ] && [ -z "$(git status --porcelain)" ]; then echo "$(date '+%F %T') niets nieuws"; exit 0; fi
EIG=$(python3 -c 'import json;print(json.load(open("links.json"))["eigenaar"])')
REPO=$(python3 -c 'import json;print(json.load(open("links.json"))["repo"])')
URL=$(python3 -c 'import json;print(json.load(open("links.json"))["url"])')
[ -d .git ] || { git init -q -b main; }
if ! gh repo view "$EIG/$REPO" >/dev/null 2>&1; then
  gh repo create "$EIG/$REPO" --public --description "Easy Unfold links" --homepage "$URL" >/dev/null
fi
git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$EIG/$REPO.git"
git add -A
git diff --cached --quiet || git commit -qm "Linkpagina bijgewerkt $(date '+%F %T')"
git push -q -u origin main
gh api "repos/$EIG/$REPO/pages" >/dev/null 2>&1 || gh api -X POST "repos/$EIG/$REPO/pages" -f 'source[branch]=main' -f 'source[path]=/' >/dev/null 2>&1 || true
want=$(git rev-parse HEAD)
for i in $(seq 1 36); do
  live=$(curl -s "${URL}?v=$RANDOM" | grep -c 'class="btn' || true)
  st=$(gh api "repos/$EIG/$REPO/pages/builds/latest" --jq '.status+" "+.commit' 2>/dev/null || echo "wacht")
  [[ "$st" == "built $want" ]] && [ "$live" -gt 0 ] && break
  sleep 5
done
code=$(curl -s -o /dev/null -w '%{http_code}' "$URL"); logo=$(curl -s -o /dev/null -w '%{http_code}' "${URL}logo.png")
echo "pagina $code · logo $logo · knoppen live $live · build: $st"
[ "$code" = 200 ] && [ "$logo" = 200 ] && echo "LIVE: $URL" || { echo "FOUT: nog niet live, probeer zo opnieuw"; exit 1; }
