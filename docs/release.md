# Build, Release & Asset Generation Guide

This document describes how to build, version, regenerate assets/demos, and deploy **ManyEquations v2.0**.

---

## 1. Prerequisites

- [`mise`](https://mise.jdx.dev/) (pins Node.js 24 via `mise.toml`)
- `ffmpeg` (only required when regenerating `docs/demo.gif`)
- `firebase`, `gcloud`, and `gh` CLIs (for `mise run sync:secrets`)

Install dependencies:

```bash
mise install
npm install
```

---

## 2. Quality & Verification (`mise run verify`)

Before committing or releasing, run the single-command verification gate:

```bash
mise run verify
```

This runs in sequence:

1. `mise run format` — formats all files with Prettier (`.prettierrc`).
2. `mise run check`:
   - `npm run lint` — ESLint (`--max-warnings=0`)
   - `npm run format:check` — Prettier check
   - `npm run typecheck` — `tsc --noEmit`
   - `npm run knip` — checks for unused files, dependencies, and exports (`.knip.json`)
   - `npm run dupcheck` — checks for duplicated code (`.jscpd.json`, threshold 5%)
   - `npm run test:coverage` — Vitest unit & integration tests (enforces >= 80% coverage)
   - `npm run build` — `vite build && tsc -b` (strips all `data-testid` attributes)
   - `./scripts/check-no-testids.sh` — verifies `dist/` contains zero `data-testid` attributes
3. `mise run test:e2e` — Playwright E2E tests against `VITE_DEMO_MODE=true`.

---

## 3. Updating Version Labels & Creating a Release

The footer displays the app version, short Git commit SHA (linked to GitHub), and UTC build timestamp (`src/lib/version.ts`), injected automatically at build time in `vite.config.ts`:

- `__APP_VERSION__` <- `package.json` `"version"`
- `__GIT_COMMIT__` / `__GIT_COMMIT_SHORT__` <- `GITHUB_SHA` or `git rev-parse HEAD`
- `__BUILD_TIME__` <- ISO UTC timestamp at build time

To cut a new release:

1. Bump `"version"` in `package.json` (e.g., `"2.0.0"` -> `"2.1.0"`).
2. Run `mise run verify` to confirm all checks pass.
3. Commit and push to `master`:
   ```bash
   git add package.json
   git commit -m "chore(release): bump version to 2.1.0"
   git push origin master
   ```
4. Tag and publish the GitHub Release:
   ```bash
   git tag -a 2.1.0 -m "Release 2.1.0"
   git push origin 2.1.0
   gh release create 2.1.0 --title "v2.1.0" --generate-notes
   ```

---

## 4. Regenerating Favicons & OG Image

All icons (`favicon.ico`, `favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`, `android-chrome-*.png`, `og-logo.png`, and `manifest.webmanifest`) are generated from the single vector source `assets/logo.svg`.

After editing `assets/logo.svg`, run:

```bash
mise run gen:favicons
```

Commit the updated files in `public/` along with `assets/logo.svg`.

---

## 5. Regenerating `docs/demo.gif`

`docs/demo.gif` (embedded in `README.md`) is recorded deterministically against `VITE_DEMO_MODE=true` using Playwright (`e2e/record-demo.spec.ts`) and encoded with `ffmpeg`.

After UI or feature changes, regenerate the demo GIF:

```bash
mise run gen:gif
```

Review `docs/demo.gif` and commit it in your PR.

---

## 6. Indexing Demo Equations

Each built-in equation lives in its own file under `src/data/demo-equations/<id>.json`. After adding or editing an equation JSON file, regenerate `src/data/demo-equations.json`:

```bash
mise run index-demo
```

---

## 7. Syncing GitHub Secrets & Deploying (GitHub Actions)

Production deploys run exclusively via GitHub Actions (`.github/workflows/deploy.yml`) on pushes to `master` (not locally).

### Syncing Secrets (`mise run sync:secrets`)

To sync the 6 `VITE_FIREBASE_*` Web App config secrets and `FIREBASE_SERVICE_ACCOUNT_MANYEQUATIONS` from Firebase/GCP into GitHub Actions Secrets:

```bash
mise run sync:secrets
```

### Triggering Deployment

Push to `master` or trigger manually via `gh workflow run deploy.yml`. The workflow builds with `VITE_FIREBASE_*` GitHub Secrets, verifies `scripts/check-no-testids.sh`, and deploys to Firebase Hosting (`live`).
