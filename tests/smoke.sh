#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

docker compose -f "$ROOT/docker-compose.yml" config >/dev/null
npm test --prefix "$ROOT" >/dev/null
npm run lint --prefix "$ROOT" >/dev/null
bash "$ROOT/scripts/package.sh" --check >/dev/null

printf 'Strapi smoke checks passed.\n'
