#!/usr/bin/env bash
set -euo pipefail

rm -rf e2e/videos
mkdir -p e2e/videos docs

echo "==> Starting Vite demo server on port 4179..."
VITE_DEMO_MODE=true npx vite --port 4179 --strictPort --host 127.0.0.1 </dev/null >/tmp/manyeq-demo.log 2>&1 &
SERVER_PID=$!
trap 'kill ${SERVER_PID} >/dev/null 2>&1 || true' EXIT

for _ in $(seq 1 30); do
  if curl -sf http://127.0.0.1:4179 >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

echo "==> Recording Playwright walkthrough..."
SKIP_WEBSERVER=1 RECORD_DEMO=true npx playwright test --config e2e/playwright.config.ts --project=chromium

VIDEO_FILE=$(find e2e/videos -name '*.webm' | head -n 1)
if [[ -z "${VIDEO_FILE}" ]]; then
  echo "ERROR: No recorded .webm video found." >&2
  exit 1
fi

echo "==> Converting ${VIDEO_FILE} -> docs/demo.gif..."
ffmpeg -y -i "${VIDEO_FILE}" \
  -vf "fps=12,scale=960:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" \
  docs/demo.gif

rm -rf e2e/videos
echo "OK: Generated docs/demo.gif"
