#!/usr/bin/env bash
set -euo pipefail

if [[ ! -d "dist" ]]; then
  echo "ERROR: dist/ directory not found. Run 'npm run build' first." >&2
  exit 1
fi

if grep -rn "data-testid" dist/ >/dev/null 2>&1; then
  echo "ERROR: Found data-testid attributes in production dist/ build:" >&2
  grep -rn "data-testid" dist/ >&2
  exit 1
fi

echo "OK: Zero data-testid attributes found in dist/."
