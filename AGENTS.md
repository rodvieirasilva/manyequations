# AGENTS.md — ManyEquations v2.0

Instructions for AI coding agents and contributors working in this repository.

## Project Overview

- **Purpose:** Study, create, compute, plot, and share mathematical and scientific equations.
- **Hosting & Cost:** Free **Firebase Spark Plan ($0/month)** — static Vite SPA on Firebase Hosting + Cloud Firestore + Firebase Auth (`firebase` v13 modular SDK). No Cloud Functions or Algolia required.
- **Frontend Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, TanStack Router (`src/routes/`), TanStack Query, `mathjs`, KaTeX, DOMPurify, Chart.js v4, TipTap, Fuse.js, Lucide Icons.
- **Legacy v1.0.0:** Preserved at Git tag `1.0.0`.
- **Docs:** See `docs/release.md`, `docs/v2-modernization-plan.md`, and `docs/firestore-schema.md`.

## Preferred Commands (`mise`)

Always prefer short `mise run <task>` commands (defined in `mise.toml`) over long `npm`/`npx` chains:

| Task                     | Purpose                                                                                                 |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `mise run dev`           | Start Vite dev server                                                                                   |
| `mise run check`         | Full gate: lint, format check, typecheck, `knip`, `jscpd`, coverage (>=80%), build, `data-testid` check |
| `mise run verify`        | Format, run `check`, and run Playwright E2E tests in one command                                        |
| `mise run test`          | Run Vitest unit & integration tests                                                                     |
| `mise run test:coverage` | Run Vitest with V8 coverage (>= 80% thresholds)                                                         |
| `mise run test:e2e`      | Run Playwright E2E tests (`VITE_DEMO_MODE=true`)                                                        |
| `mise run build`         | Production build (`vite build && tsc -b`, strips `data-testid`)                                         |
| `mise run lint`          | Run ESLint (`--max-warnings=0`)                                                                         |
| `mise run format`        | Format all files with Prettier                                                                          |
| `mise run gen:favicons`  | Regenerate favicons, OG image, and manifest from `assets/logo.svg`                                      |
| `mise run gen:gif`       | Record Playwright walkthrough and encode `docs/demo.gif`                                                |
| `mise run index-demo`    | Combine `src/data/demo-equations/*.json` into `src/data/demo-equations.json`                            |
| `mise run sync:secrets`  | Sync Firebase Web SDK config & deploy service account to GitHub Actions secrets                         |

## Engineering Rules

1. **Zero Warnings & Formatting:** ESLint (`--max-warnings=0`), Prettier, and `tsc --noEmit` must pass cleanly.
2. **DRY & Dead-Code Free:** Keep `knip` (`.knip.json`) and `jscpd` (`.jscpd.json`, threshold 5%) passing.
3. **Prefer Dotfiles (`.files`):** Store tool and env config in `.env`, `.prettierrc`, `.prettierignore`, `.knip.json`, `.jscpd.json`, `.gitleaks.toml`, `.editorconfig`, `.firebaserc` instead of inline CLI flags.
4. **No Long Inline Strings:** Keep SVGs in `assets/`, static catalogs in `src/data/*.json`, and copy/templates in dedicated modules.
5. **Security & Safe Math:**
   - Never use `eval()`, `new Function()`, or `innerHTML` without `sanitizeHtml()` (`DOMPurify`).
   - Use `evaluateFormula()` / `validateFormulaSyntax()` in `src/lib/math-eval.ts`.
   - Never commit `.env` or secrets (scanned by `gitleaks` in CI).
6. **`data-testid` Stripping:** Add `data-testid` to interactive elements for Vitest/Playwright, and ensure production `dist/` contains zero `data-testid` attributes (`scripts/vite-strip-testid.ts` + `scripts/check-no-testids.sh`).
7. **Minimum 80% Coverage:** All PRs must maintain >= 80% coverage across statements, branches, functions, and lines.
8. **Firestore Backward Compatibility:** Preserve existing `equations` and `users` field names (`createAt`, `updateAt`, `author_uid`, `mathValue`, `variables[].toCalc`). Multi-language descriptions are encoded inside `description` via `<!-- lang:code -->...<!-- /lang -->` tags (`src/lib/i18n.ts`).
9. **Demo Catalog & CI Deploys:** Edit individual files under `src/data/demo-equations/<id>.json` and run `mise run index-demo` to regenerate `src/data/demo-equations.json`. Production deploys run via GitHub Actions on `master` (never deploy locally).
