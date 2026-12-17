#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST_DIR="$ROOT/dist"

required_files=(
  "package.json"
  "strapi-server.js"
  "strapi-admin.js"
  "server/services/submission-service.js"
  "docs/en/guide.md"
  "docs/ru/guide.md"
  "marketplace/en/listing.md"
  "marketplace/ru/listing.md"
  "docker-compose.yml"
  "tests/fake-api/router.php"
  "tests/smoke.sh"
  ".github/workflows/ci.yml"
)

fail() {
  printf 'package check failed: %s\n' "$1" >&2
  exit 1
}

for file in "${required_files[@]}"; do
  [[ -f "$ROOT/$file" ]] || fail "missing $file"
done

grep -q '"name": "@vedismm/strapi-plugin-vedismm"' "$ROOT/package.json" || fail "npm package name missing"
grep -q 'Strapi Marketplace' "$ROOT/docs/en/guide.md" || fail "English guide misses marketplace link"
grep -q 'VediSMM account' "$ROOT/marketplace/en/listing.md" || fail "listing misses external account disclosure"

mkdir -p "$DIST_DIR"
rm -f "$DIST_DIR"/*.tgz
(
  cd "$ROOT"
  NPM_CONFIG_CACHE="$ROOT/.npm-cache" npm pack --pack-destination "$DIST_DIR" >/dev/null
)

archive="$(find "$DIST_DIR" -maxdepth 1 -name '*.tgz' -print -quit)"
[[ -n "$archive" ]] || fail "npm pack did not produce a tarball"
entries="$(tar -tzf "$archive")"
[[ "$entries" == *"package/server/services/vedismm-gateway.js"* ]] || fail "archive misses gateway"
[[ "$entries" == *"package/admin/src/pages/TrackingSettings.js"* ]] || fail "archive misses tracking settings page"
for guide in ru en; do
  [[ "$entries" == *"package/docs/$guide/guide.md"* ]] || fail "archive misses $guide guide"
done
if grep -Eq '(^|/)(tests|node_modules|[.]env|[.]git|[.]npm-cache)(/|$)|[.]tgz$' <<<"$entries"; then
  fail "archive contains development or private files"
fi
tar -xOf "$archive" package/admin/src/pages/TrackingSettings.js | grep -q "require('@strapi/strapi/admin')" || fail "admin page misses Strapi 5 fetch client"
if tar -xOf "$archive" package/admin/src/pages/TrackingSettings.js | grep -q '@strapi/helper-plugin'; then
  fail "admin page contains an unresolved Strapi 4 import"
fi
if tar -xOf "$archive" package/server/index.js package/admin/src/pages/TrackingSettings.js | grep -Eq 'configured-token|/Users/|/home/'; then
  fail "archive leaks a token fixture or local path"
fi

printf 'Built %s\n' "$archive"
