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
[[ "$entries" != *"package/tests/"* ]] || fail "archive contains tests"

printf 'Built %s\n' "$archive"
