#!/usr/bin/env bash
set -euo pipefail

echo "==> Running quality gates..."
npm run lint
npm run format:check
npm run typecheck
npm run knip
npm run dupcheck
npm run test:coverage

echo "==> Building production bundle..."
npm run build
./scripts/check-no-testids.sh

echo "==> Deploying to Firebase Hosting & Firestore rules..."
npx firebase deploy --only hosting,firestore
