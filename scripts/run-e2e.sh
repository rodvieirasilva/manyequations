#!/usr/bin/env bash
set -euo pipefail

echo "==> Starting Vite demo server for E2E..."
VITE_DEMO_MODE=true npx vite --port 4173 --strictPort --host 127.0.0.1 </dev/null >/tmp/manyeq-e2e.log 2>&1 &
SERVER_PID=$!
trap 'kill ${SERVER_PID} >/dev/null 2>&1 || true' EXIT

for _ in $(seq 1 40); do
  if curl -sf http://127.0.0.1:4173 >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

SKIP_WEBSERVER=1 npx playwright test --config e2e/playwright.config.ts "$@"
