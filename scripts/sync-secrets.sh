#!/usr/bin/env bash
set -euo pipefail

# Sync all GitHub Actions secrets for Firebase Hosting & Web App config
# using Firebase CLI (`firebase`), Google Cloud CLI (`gcloud`), and GitHub CLI (`gh`).
#
# Prerequisites:
#   - `firebase login`
#   - `gcloud auth login` & `gcloud config set project <project-id>`
#   - `gh auth login`
#
# Usage:
#   ./scripts/sync-secrets.sh
#   FIREBASE_PROJECT_ID=manyequations GH_SA_EMAIL=github-action-...@... ./scripts/sync-secrets.sh

PROJECT_ID="${FIREBASE_PROJECT_ID:-$(node -e "console.log(JSON.parse(require('fs').readFileSync('.firebaserc','utf8')).projects.default)")}"

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

echo "==> Project: $PROJECT_ID"

echo "==> Fetching Firebase Web App SDK config via Firebase CLI..."
SDK_JSON="$TMP_DIR/sdkconfig.json"
firebase apps:sdkconfig WEB --project "$PROJECT_ID" --json >"$SDK_JSON"

node -e '
const fs = require("node:fs");
const raw = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const cfg = raw.result?.sdkConfig ?? raw.sdkConfig ?? raw;
const map = {
  VITE_FIREBASE_API_KEY: cfg.apiKey,
  VITE_FIREBASE_AUTH_DOMAIN: cfg.authDomain,
  VITE_FIREBASE_PROJECT_ID: cfg.projectId,
  VITE_FIREBASE_STORAGE_BUCKET: cfg.storageBucket,
  VITE_FIREBASE_MESSAGING_SENDER_ID: cfg.messagingSenderId,
  VITE_FIREBASE_APP_ID: cfg.appId,
};
for (const [k, v] of Object.entries(map)) {
  if (!v) {
    console.error("Missing Firebase SDK config field for", k);
    process.exit(1);
  }
  fs.writeFileSync(`${process.argv[2]}/${k}.txt`, String(v));
}
' "$SDK_JSON" "$TMP_DIR"

for key in \
  VITE_FIREBASE_API_KEY \
  VITE_FIREBASE_AUTH_DOMAIN \
  VITE_FIREBASE_PROJECT_ID \
  VITE_FIREBASE_STORAGE_BUCKET \
  VITE_FIREBASE_MESSAGING_SENDER_ID \
  VITE_FIREBASE_APP_ID; do
  gh secret set "$key" <"$TMP_DIR/$key.txt"
done

echo "==> Resolving GitHub Actions deploy service account via gcloud..."
SA_EMAIL="${GH_SA_EMAIL:-$(gcloud iam service-accounts list --project "$PROJECT_ID" --format='value(email)' --filter='email:github-action-' | head -n1)}"
if [[ -z "$SA_EMAIL" ]]; then
  echo "ERROR: No github-action-* service account found in project $PROJECT_ID." >&2
  echo "Set GH_SA_EMAIL or run 'firebase init hosting:github' first." >&2
  exit 1
fi

echo "==> Ensuring minimal Firebase Hosting IAM roles on $SA_EMAIL..."
for role in roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer roles/firebase.viewer; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$SA_EMAIL" \
    --role="$role" \
    --quiet >/dev/null
done

echo "==> Creating temporary service account key and uploading FIREBASE_SERVICE_ACCOUNT_MANYEQUATIONS..."
SA_KEY="$TMP_DIR/sa-key.json"
gcloud iam service-accounts keys create "$SA_KEY" --project "$PROJECT_ID" --iam-account="$SA_EMAIL" --quiet
gh secret set FIREBASE_SERVICE_ACCOUNT_MANYEQUATIONS <"$SA_KEY"

echo "==> All GitHub Actions secrets updated cleanly (temporary files deleted)."
