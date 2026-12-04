# Many Equations

[![CI](https://github.com/rodvieirasilva/manyequations/actions/workflows/ci.yml/badge.svg)](https://github.com/rodvieirasilva/manyequations/actions/workflows/ci.yml)
[![Deploy](https://github.com/rodvieirasilva/manyequations/actions/workflows/deploy.yml/badge.svg)](https://github.com/rodvieirasilva/manyequations/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](LICENSE)

**Study, create, compute, plot, and share mathematical and scientific equations.**

Live app: [https://manyequations.web.app](https://manyequations.web.app)

![Many Equations Demo](docs/demo.gif)

---

## Features (v2.0)

- **Instant Fuzzy Search & Tags**: Client-side search across equation titles, `#tags`, descriptions, formulas, and variables powered by `fuse.js` + TanStack Query caching.
- **Multi-Language (`EN`, `PT-BR`, `ES`)**: Auto-detects browser locale with a header/mobile switcher, localized UI, toasts, 62 physical quantities & 63 SI units, and per-equation/variable `<!-- lang:code -->` descriptions.
- **Friendly URL Slugs**: Auto-calculated kebab-case shareable IDs when creating or forking equations (customizable).
- **Safe Math Evaluation**: Sandboxed formula evaluation with `mathjs` (backward-compatible with legacy `Math.*` expressions, zero `eval()`).
- **Interactive Charting**: Plot any variable against another with Chart.js v4, nice tick intervals, and Light/Dark adaptive themes.
- **Authoring, Editing & Forking**: TipTap rich-text editor, live KaTeX preview, SI unit/quantity catalog, and live formula syntax validation.
- **AI & Agent Ready**:
  - [`public/llms.txt`](public/llms.txt) guide for LLMs and browser agents
  - Schema.org `MathSolver` + `CreativeWork` JSON-LD on every equation page
  - One-click **Copy as Markdown (AI)** and **Download JSON** export
  - Deep-linkable calculator query parameters (e.g. `/equations/quadratic-formula?a=1&b=-5&c=6`)
- **Free Firebase Spark Hosting**: Static Vite SPA on Firebase Hosting + Cloud Firestore + Firebase Auth (`firebase` v13 modular SDK) — **$0/month**.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Routing & State**: TanStack Router (file-based), TanStack Query
- **Math & Charts**: `mathjs`, KaTeX, DOMPurify, Chart.js v4 (`react-chartjs-2`), TipTap, Fuse.js
- **Backend / BaaS**: Firebase v13 (Firestore & Auth)
- **Quality & CI**: `mise.toml`, ESLint (`--max-warnings=0`), Prettier, Knip, `jscpd`, Vitest (>= 80% coverage), Playwright E2E, Gitleaks

---

## Quick Start

1. **Install tools & dependencies** (using [`mise`](https://mise.jdx.dev/)):
   ```bash
   mise install
   npm install
   ```
2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Fill in your Firebase web config (`VITE_FIREBASE_*`), or set `VITE_DEMO_MODE=true` to run locally with built-in demo equations.
3. **Run development server**:
   ```bash
   mise run dev
   ```

---

## Common Tasks (`mise`)

| Task                | Command                  | Description                                                                          |
| ------------------- | ------------------------ | ------------------------------------------------------------------------------------ |
| Dev server          | `mise run dev`           | Start Vite dev server                                                                |
| Full verify         | `mise run verify`        | Format, `check`, and Playwright E2E tests (including WCAG 2.1 AA)                    |
| Quality gate        | `mise run check`         | Lint, Prettier, Typecheck, Knip, `jscpd`, >=80% Coverage, Build, `data-testid` check |
| Index demo data     | `mise run index-demo`    | Combine `src/data/demo-equations/*.json` into `src/data/demo-equations.json`         |
| Sync GH secrets     | `mise run sync:secrets`  | Sync Firebase SDK & deploy service account to GitHub Secrets                         |
| Unit & Integration  | `mise run test:coverage` | Run Vitest with V8 coverage (>= 80% threshold)                                       |
| E2E tests           | `mise run test:e2e`      | Run Playwright E2E suite against demo mode                                           |
| Regenerate favicons | `mise run gen:favicons`  | Generate all favicons, OG image & manifest from `assets/logo.svg`                    |
| Regenerate GIF      | `mise run gen:gif`       | Record Playwright walkthrough and encode `docs/demo.gif`                             |

---

## Release & Production Guarantees

See [`docs/release.md`](docs/release.md) for the full build, versioning, asset/demo regeneration, and GitHub Actions release guide.

- **No `data-testid` in production**: `scripts/vite-strip-testid.ts` strips all `data-testid` attributes during `npm run build` (verified by `scripts/check-no-testids.sh`).
- **Build traceability**: Footer displays the app version, short Git commit SHA (linked to GitHub), and UTC build timestamp.
- **v1.0.0 Legacy Archive**: Preserved at Git tag [`1.0.0`](https://github.com/rodvieirasilva/manyequations/releases/tag/1.0.0).
