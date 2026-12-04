# ManyEquations v2.0 — Modernization Plan

> **Target:** Modernize ManyEquations from Angular 10 + Algolia + Cloud Functions to **React + Vite + TypeScript + TanStack Router + TanStack Query + Firebase v13**, keeping **100% free hosting on Firebase Spark Plan ($0/month)** and **100% compatibility with existing Firestore data**.
>
> **Reference:** See [firestore-schema.md](./firestore-schema.md) for the exact Firestore data contract, safe math evaluation rules, and security rules.
>
> **Legacy baseline:** Git tag `1.0.0` preserves the full v1.0.0 Angular codebase on GitHub.

---

## Global Engineering & Quality Rules (Enforced Across All Phases)

Every phase **must** follow these rules:

1. **Zero Warnings Policy:** ESLint (`--max-warnings=0`), TypeScript (`tsc -b`), and Prettier (`prettier --check .`) must pass with **0 errors and 0 warnings**.
2. **DRY & Dead-Code Prevention:**
   - Run **`knip`** to ensure zero unused files, unused dependencies, or unused exports.
   - Run **`jscpd`** (copy-paste detector, `--threshold 5`) to prevent duplicated code; extract shared helpers/components instead of copy-pasting.
3. **No Long Inline Strings in Code:**
   - Never embed long SVG paths, base64 data URIs, long HTML snippets, or large static copy blocks inside `.ts`/`.tsx` files.
   - Place SVGs in `src/assets/` or `public/assets/`, static catalogs (like SI units) in `src/data/*.json`, and copy/templates in dedicated data files.
   - Enforce with ESLint (`max-len` / clean module separation).
4. **Testing & Coverage (>= 80%):**
   - **Unit tests** (Vitest), **Integration tests** (Vitest + React Testing Library), and **E2E tests** (Playwright).
   - Minimum **80% coverage** enforced in Vitest (`lines`, `functions`, `branches`, `statements`).
5. **`data-testid` Stripped in Production Release Builds:**
   - Add `data-testid="..."` to interactive UI elements for deterministic tests.
   - Production builds (`npm run build`) **must strip all `data-testid` attributes** via a Vite transform plugin (unless `VITE_KEEP_TESTIDS=true` is explicitly set for E2E runs). Verify with a post-build check that `dist/` contains zero `data-testid` strings.
6. **Zero Secret Leaks:**
   - Never commit `.env`, service accounts, or private keys.
   - `gitleaks` runs in GitHub Actions on every push & PR.
7. **Tooling via `mise.toml` & Shell Scripts:**
   - No `.bat` scripts. Pin tool versions (`node`) and define standard tasks in `mise.toml`, with portable Bash scripts in `scripts/*.sh` (`#!/usr/bin/env bash`, `set -euo pipefail`).
8. **Prefer Dotfiles (`.files`) for Tool & Env Config:**
   - Keep CLI commands and `package.json` scripts clean—put tool parameters and environment config in their dedicated dotfiles instead of inline flags or `package.json` blocks:
     - `.env` / `.env.example` (Vite & Firebase env params)
     - `.prettierrc` & `.prettierignore`
     - `.jscpd.json` (duplicate-code thresholds & ignores)
     - `.knip.json` (unused code/deps config)
     - `.gitleaks.toml` (secret scanning rules/allowlist)
     - `.editorconfig` (formatting defaults)
     - `.firebaserc` (Firebase project alias)
     - `.gitignore`

---

## Architecture Decisions (Free-Tier First)

| Concern           | v1.0.0                                      | v2.0 Choice                                                                                                | Why (Free-Tier & Simplicity)                                                               |
| ----------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Hosting**       | Firebase Hosting (Angular SPA)              | **Firebase Hosting** (Vite static SPA in `dist/`)                                                          | **Free on Spark Plan** (no Blaze / Cloud Run required).                                    |
| **Database**      | Cloud Firestore                             | **Cloud Firestore** (`firebase` v13 modular SDK)                                                           | **Free on Spark Plan**; keeps existing `equations` & `users` data.                         |
| **Auth**          | Firebase Auth v7                            | **Firebase Auth** (`firebase/auth` v13)                                                                    | **Free on Spark Plan**; Email/Password + Google Sign-In.                                   |
| **Search**        | Algolia + Firebase Functions (Node 10)      | **Firestore + `fuse.js` client-side fuzzy search** (cached via TanStack Query)                             | **Eliminates Cloud Functions (Blaze requirement)** and removes leaked `ALGOLIA_ADMIN_KEY`. |
| **Framework**     | Angular 10 + Angular Material + Flex Layout | **React 19 + Vite + TypeScript + Tailwind CSS v4**                                                         | Fast builds, tiny bundle, modern DX.                                                       |
| **Routing**       | Angular Router                              | **TanStack Router** (`@tanstack/react-router`, file-based routes in `src/routes/`)                         | Type-safe App Router with search params & loaders.                                         |
| **Server State**  | Ad-hoc services                             | **TanStack Query** (`@tanstack/react-query`)                                                               | Automatic caching (minimizes Firestore reads!), mutations, invalidation.                   |
| **Math Engine**   | `eval()` (unsafe)                           | **`mathjs`** with legacy `Math.*` adapter                                                                  | Safe sandboxed evaluation; compatible with existing Firestore formulas.                    |
| **Math Render**   | MathJax v3 (CDN script)                     | **KaTeX** (`katex`) + **DOMPurify**                                                                        | Instant synchronous rendering, no external CDN script hacks.                               |
| **Rich Text**     | Vendored CKEditor 5 + `.zip`                | **TipTap** (`@tiptap/react`, `@tiptap/starter-kit`)                                                        | Clean React editor outputting HTML compatible with existing `description` fields.          |
| **Charts**        | Chart.js v2 + `ng2-charts`                  | **Chart.js v4** + `react-chartjs-2`                                                                        | Lightweight charting + ported `looseLabelMethod`.                                          |
| **Icons & Share** | FontAwesome 5 + AddThis (dead)              | **`lucide-react`** + Web Share API / Copy Link                                                             | Zero dead third-party scripts.                                                             |
| **Quality & CI**  | Karma + Protractor + TSLint + `deploy.bat`  | **Vitest + RTL + Playwright + ESLint + Prettier + Knip + jscpd + Gitleaks + `mise.toml` + GitHub Actions** | Automated security, quality, >=80% coverage, and auto-deploy.                              |

---

## Target Directory Structure

```text
manyequations/
├── .github/
│   └── workflows/
│       ├── ci.yml                 # Gitleaks, lint, format, knip, jscpd, unit+int (>=80%), E2E, build
│       └── deploy.yml             # Auto-deploy to Firebase Hosting on master push
├── assets/
│   └── logo.svg                   # Master SVG logo (source of truth for all favicons & OG image)
├── docs/
│   ├── v2-modernization-plan.md
│   ├── firestore-schema.md
│   └── demo.gif                   # Auto-generated walkthrough GIF embedded in README.md
├── e2e/
│   ├── playwright.config.ts
│   ├── app.spec.ts                # Core E2E flows
│   └── record-demo.spec.ts        # Scripted walkthrough to generate docs/demo.gif
├── public/
│   ├── llms.txt                   # AI-readable site guide & schema summary
│   ├── robots.txt
│   └── ...                        # Auto-generated favicons, manifest.webmanifest, og-logo.png
├── scripts/
│   ├── deploy.sh                  # Portable bash deploy script (replaces deploy.bat)
│   ├── generate-favicons.mjs      # Generates all favicons + manifest from assets/logo.svg
│   ├── generate-gif.sh            # Runs Playwright demo recording + ffmpeg -> docs/demo.gif
│   ├── check-no-testids.sh        # Verifies dist/ has zero data-testid attributes
│   └── vite-strip-testid.ts       # Vite plugin stripping data-testid in production builds
├── src/
│   ├── main.tsx
│   ├── index.css                  # Tailwind CSS v4 + KaTeX CSS + design tokens
│   ├── routeTree.gen.ts           # Auto-generated by TanStack Router plugin
│   ├── data/
│   │   └── si-units.json          # SI units & quantities catalog (extracted from code)
│   ├── lib/
│   │   ├── firebase.ts            # Firebase v13 init (app, auth, db) + E2E mock mode support
│   │   ├── equations.ts           # Firestore CRUD + converters
│   │   ├── math-eval.ts           # Safe mathjs evaluator + legacy Math.* adapter
│   │   ├── loose-label.ts         # Ported LooseLabelMethod for chart ticks
│   │   ├── sanitize.ts            # DOMPurify wrapper
│   │   ├── si-units.ts            # Typed helpers reading src/data/si-units.json
│   │   ├── version.ts             # Build version, commit SHA, timestamp & GitHub link helpers
│   │   └── export-ai.ts           # Export equation as clean Markdown / JSON / JSON-LD for AI
│   ├── hooks/
│   │   ├── useAuth.tsx
│   │   ├── useTheme.tsx
│   │   └── useEquations.ts
│   ├── types/
│   │   └── equation.ts
│   ├── components/
│   │   ├── Layout.tsx             # Modernized navbar, mobile drawer menu, footer w/ version link
│   │   ├── CommandSearch.tsx      # Keyboard-accessible search bar (Cmd/Ctrl+K or /)
│   │   ├── Toast.tsx              # Accessible feedback notifications
│   │   ├── MathDisplay.tsx        # KaTeX / sanitized HTML formula renderer
│   │   ├── RichTextEditor.tsx     # TipTap editor wrapper
│   │   ├── EquationCard.tsx
│   │   ├── VariableCalculator.tsx
│   │   ├── EquationChart.tsx
│   │   ├── VariableFormModal.tsx
│   │   ├── UnitSelect.tsx
│   │   ├── ShareButton.tsx        # Web Share API + Copy Link + Copy for AI (Markdown/JSON)
│   │   └── EquationJsonLd.tsx     # Dynamic JSON-LD structured data for AI & SEO
│   └── routes/
│       ├── __root.tsx
│       ├── index.tsx
│       ├── equations/
│       │   ├── new.tsx
│       │   ├── $equationId.tsx
│       │   └── $equationId.edit.tsx
│       ├── auth/
│       │   ├── sign-in.tsx
│       │   ├── sign-up.tsx
│       │   ├── forgot-password.tsx
│       │   └── verify-email.tsx
│       └── ...                    # Legacy v1 redirect routes
├── .editorconfig
├── .env.example
├── .firebaserc
├── .gitleaks.toml
├── .gitignore
├── .jscpd.json
├── .knip.json
├── .prettierignore
├── .prettierrc
├── eslint.config.js
├── mise.toml
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Execution Phases

Execute phases **strictly in order**. Run the verification commands at the end of every phase before moving to the next.

---

### Phase 0 — Branch Setup, `mise.toml`, Clean Slate & SVG Logo

**Goal:** Start v2.0 on a clean branch, configure `mise.toml`, remove legacy Angular/Functions files (safely preserved under tag `1.0.0`), and extract reusable data/assets.

**Tasks:**

1. Create a working branch from `master`:
   ```bash
   git checkout -b feat/v2-modernization
   ```
2. Create `mise.toml` pinning Node 24 and defining tasks:
   - `dev`, `build`, `lint`, `format`, `format:check`, `typecheck`, `knip`, `dupcheck`, `test`, `test:coverage`, `test:e2e`, `gen:favicons`, `gen:gif`, `check` (runs all quality gates), `deploy`.
3. Extract data & assets before deleting legacy code:
   - Convert `src/app/unit/si-units.ts` data into `src/data/si-units.json`.
   - Create a crisp vector `assets/logo.svg` (the `f(x)` ManyEquations mark) as the single source of truth for favicons & navbar branding.
4. Remove legacy v1 files/folders:
   - `angular.json`, `.browserslistrc`, `karma.conf.js`, `tslint.json`, `deploy.bat`
   - `tsconfig.app.json`, `tsconfig.base.json`, `tsconfig.spec.json`, `tsconfig.json`
   - `e2e/`, `functions/`, `database.rules.json`, `storage.rules`
   - `src/app/`, `src/environments/` (including stray `values.yml`), `src/main.ts`, `src/polyfills.ts`, `src/test.ts`, `src/styles.scss`, `src/variables.scss`, `src/assets/`
   - Old `package.json`, `package-lock.json`
5. Keep untouched:
   - `.firebaserc`, `firestore.indexes.json`, `LICENSE`, `docs/`
6. Update `firebase.json` for Spark-free static hosting (`public: "dist"`) + Firestore rules only.
7. Update `firestore.rules` to match [firestore-schema.md §5](./firestore-schema.md#5-firestore-security-rules-firestorerules).

**Verification:**

- `mise tasks` lists all defined tasks.
- `git status` confirms legacy files removed and `assets/logo.svg`, `src/data/si-units.json`, `docs/`, `firebase.json`, `firestore.rules` exist.

---

### Phase 1 — Scaffold React + Vite + TanStack + Quality Tooling + Build Metadata + `data-testid` Stripper

**Goal:** Install all dependencies, configure linters/formatter/dead-code/duplicate checks, auto-generate favicons from `assets/logo.svg`, inject build version metadata, and strip `data-testid` in production builds.

**Tasks:**

1. Initialize `package.json` (`"type": "module"`, `"version": "2.0.0"`) with scripts matching `mise.toml`.
2. Install runtime dependencies:
   ```bash
   npm install react react-dom \
     @tanstack/react-router @tanstack/react-query \
     firebase \
     mathjs katex dompurify fuse.js \
     chart.js react-chartjs-2 \
     @tiptap/react @tiptap/pm @tiptap/starter-kit \
     lucide-react
   ```
3. Install dev dependencies:
   ```bash
   npm install -D vite @vitejs/plugin-react \
     @tanstack/router-plugin @tanstack/react-router-devtools @tanstack/react-query-devtools \
     typescript @types/react @types/react-dom @types/katex @types/dompurify \
     tailwindcss @tailwindcss/vite \
     vitest @vitest/coverage-v8 @testing-library/react @testing-library/user-event @testing-library/jest-dom jsdom \
     @playwright/test \
     eslint @eslint/js typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh globals \
     prettier eslint-config-prettier \
     knip jscpd \
     sharp to-ico
   ```
4. Create `scripts/vite-strip-testid.ts`:
   - Custom Vite plugin (`enforce: 'pre'`, `apply: 'build'`) that removes `data-testid={...}` and `data-testid="..."` from `.tsx`/`.jsx` files during production builds unless `process.env.VITE_KEEP_TESTIDS === 'true'`.
5. Create `scripts/check-no-testids.sh` (chmod `+x`):
   - Greps `dist/` for `data-testid` and exits non-zero if any match is found.
6. Create `scripts/generate-favicons.mjs`:
   - Reads `assets/logo.svg` using `sharp` + `to-ico` and generates:
     - `public/favicon.ico` (16, 32, 48)
     - `public/favicon.svg`
     - `public/favicon-32x32.png`
     - `public/apple-touch-icon.png` (180x180)
     - `public/android-chrome-192x192.png`
     - `public/android-chrome-512x512.png`
     - `public/og-logo.png` (1200x630 social preview card)
     - `public/manifest.webmanifest`
   - Run `node scripts/generate-favicons.mjs` to populate `public/`.
7. Configure `vite.config.ts`:
   - Inject build metadata via `define`:
     - `__APP_VERSION__`: `package.json` `version`
     - `__GIT_COMMIT__`: `process.env.GITHUB_SHA || git rev-parse HEAD`
     - `__GIT_COMMIT_SHORT__`: first 7 chars
     - `__BUILD_TIME__`: `new Date().toISOString()`
     - `__REPO_URL__`: `'https://github.com/rodvieirasilva/manyequations'`
   - Register `tanstackRouter({ target: 'react', autoCodeSplitting: true })`, `stripTestIdPlugin()`, `react()`, `tailwindcss()`.
   - Configure Vitest with `coverage`:
     ```ts
     coverage: {
       provider: 'v8',
       reporter: ['text', 'lcov', 'html'],
       exclude: ['src/routeTree.gen.ts', 'src/test/**', '**/*.d.ts', 'src/main.tsx'],
       thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
     }
     ```
8. Configure tool dotfiles (no bloated inline CLI flags or `package.json` tool blocks):
   - `eslint.config.js` (flat config, strict TypeScript + React Hooks + Prettier compatibility + `max-len` rule to discourage long inline strings)
   - `.prettierrc` & `.prettierignore`
   - `.knip.json` (unused files/deps/exports config)
   - `.jscpd.json` (`threshold: 5`, ignores `dist/`, `coverage/`, `src/routeTree.gen.ts`)
   - `.gitleaks.toml` (extends default ruleset with allowlist for `.env.example` & demo fixtures)
   - `.editorconfig` (keep/standardize UTF-8, LF, 2-space indent)
9. Create `.env.example` (Firebase `VITE_FIREBASE_*` keys) and ensure `.env`, `.env.local`, `coverage/`, `playwright-report/`, `test-results/` are in `.gitignore`.
10. Create `index.html` (referencing auto-generated favicons/manifest, clean OpenGraph meta tags, **no AddThis**, **no `window.process` hack**) and `src/index.css` (Tailwind v4 + KaTeX CSS + design tokens).
11. Create `scripts/deploy.sh` (chmod `+x`): runs `mise run check`, `npm run build`, `scripts/check-no-testids.sh`, and `firebase deploy --only hosting,firestore:rules`.

**Verification:**

- `npm run build && ./scripts/check-no-testids.sh` succeeds.
- `npm run lint` (with `--max-warnings=0`), `npm run format:check`, `npx knip`, and `npx jscpd src` all pass.

---

### Phase 2 — Core Libraries & Unit Tests

**Goal:** Implement and thoroughly unit-test all pure modules with >= 90% coverage on `src/lib/`.

**Tasks:**

1. Create `src/types/equation.ts` matching [firestore-schema.md §2](./firestore-schema.md#2-typescript-domain-types-srctypesequationts).
2. Create `src/lib/math-eval.ts`:
   - `normalizeLegacyExpr`, `evaluateFormula`, `plotVariable` using `mathjs` (zero `eval()`).
3. Create `src/lib/loose-label.ts`:
   - `looseLabels(min, max, ntick): number[]` handling edge cases cleanly.
4. Create `src/lib/sanitize.ts`:
   - `sanitizeHtml(html: string): string` via `DOMPurify`.
5. Create `src/lib/si-units.ts`:
   - Typed reader over `src/data/si-units.json` (`getQuantities()`, `getUnitsForQuantity()`, `getAllUnits()`).
6. Create `src/lib/version.ts`:
   - Exports `APP_VERSION`, `GIT_COMMIT`, `GIT_COMMIT_SHORT`, `BUILD_TIME`, `REPO_URL`, `getCommitUrl()`, `getReleaseUrl()`.
7. Create `src/lib/export-ai.ts`:
   - `equationToMarkdown(eq: Equation): string` (clean Markdown with LaTeX block, description, and variables table).
   - `equationToJson(eq: Equation): string` (clean structured JSON).
   - `equationToJsonLd(eq: Equation, url: string): object` (`schema.org/MathSolver` + `CreativeWork` JSON-LD).
8. Write unit tests (`*.test.ts`) for every module in `src/lib/` including security/malicious expression tests for `math-eval.ts` and XSS sanitization tests for `sanitize.ts`.

**Verification:**

- `npm run test:coverage` passes with >= 80% coverage across all metrics.
- `npm run lint` & `npm run typecheck` pass.

---

### Phase 3 — Firebase v13, Auth Context & TanStack Query Hooks

**Goal:** Wire modular Firebase v13 (`auth`, `firestore`), Auth provider, Theme provider, and TanStack Query hooks (with a clean mock/demo mode toggle via `VITE_DEMO_MODE=true` for offline E2E & GIF recording!).

**Tasks:**

1. Create `src/lib/firebase.ts`:
   - Initialize `firebase` v13 (`initializeApp`, `getAuth`, `getFirestore`) from `import.meta.env.VITE_FIREBASE_*`.
   - Support `VITE_DEMO_MODE=true` (backed by a small seeded fixture in `src/data/demo-equations.json` so E2E tests and auto-GIF recording run reliably in CI without hitting production Firestore!).
2. Create `src/lib/equations.ts`:
   - `listEquations`, `getEquationById`, `createEquation`, `updateEquation`, `deleteEquation`, plus `fromFirestore` / `toFirestore` converters.
3. Create `src/hooks/useEquations.ts` (TanStack Query hooks with `staleTime: 5 * 60 * 1000`).
4. Create `src/hooks/useAuth.tsx` (Email/Password, Google Sign-In, email verification, password reset, `users/{uid}` sync).
5. Create `src/hooks/useTheme.tsx` (Light/Dark/System toggle persisted in `localStorage`, toggles `.dark` class).
6. Write unit tests for `equations.ts` converters and `useTheme`.

**Verification:**

- `npm run test:coverage`, `npm run lint`, `npm run build` pass.

---

### Phase 4 — UX/UI Specialist Modernization: Design System, Menus, Shell & Home Search

**Goal:** Deliver a modern, cohesive, accessible UI/UX (scientific/mathematical aesthetic, clean responsive navigation & menus, keyboard-first search, versioned footer).

**UX/UI Guidelines:**

- **Visual Direction:** Clean, high-contrast academic/modern web aesthetic (e.g., slate/zinc neutrals + indigo/blue mathematical accent, generous whitespace, crisp 1px borders, subtle elevation on hover, monospace for formulas/numbers, clear focus rings for accessibility).
- **Menus & Navigation (`src/components/Layout.tsx`):**
  - **Desktop Header:** Brand logo (`assets/logo.svg`) + "Many Equations", quick search trigger (`Cmd/Ctrl+K` or `/`), primary "New Equation" CTA, Light/Dark theme toggle, and accessible User dropdown menu (avatar, email, Profile/My Equations filter, Sign Out) or Sign In button.
  - **Mobile Menu:** Accessible slide-over drawer (`aria-expanded`, Escape to close, focus management) with all navigation actions cleanly organized.
  - **Footer:** Compact footer displaying `v2.0.0` (linked to GitHub release), short commit SHA (linked to GitHub commit URL), formatted build timestamp, and link to `/llms.txt` ("AI / Data").
- **Feedback:** Clean `Toast` component for copy-link, save, delete, and auth notifications (replacing all v1 `window.alert()` calls!).

**Tasks:**

1. Create `src/components/MathDisplay.tsx` (KaTeX + DOMPurify, `data-testid="math-display"`).
2. Create `src/components/Toast.tsx` + `useToast` hook.
3. Create `src/components/Layout.tsx` (modern navbar, mobile drawer, user dropdown menu, versioned footer with commit + timestamp + GitHub links).
4. Implement Auth routes (`sign-in`, `sign-up`, `forgot-password`, `verify-email`) with clean card layouts and inline validation (zero `window.alert`).
5. Create `src/components/EquationCard.tsx` and implement `src/routes/index.tsx`:
   - Hero/search header with keyboard shortcut (`/` / `Cmd+K`), instant `fuse.js` fuzzy search synced to `?q=`, tag/unit/author filter toggle ("All" vs "My Equations" when signed in), loading skeletons, and polished empty state.
6. Write integration tests for Home search/filtering, Layout menus/theme toggle, and Auth forms.

**Verification:**

- `npm run test:coverage` (>= 80%), `npm run lint`, `npm run build` pass.

---

### Phase 5 — Equation View, Variable Calculator, Interactive Chart & AI-Friendly Features

**Goal:** Complete equation detail page with safe calculator, responsive interactive chart, URL-parameter prefill, and AI discoverability.

**Tasks:**

1. Create `src/components/ShareButton.tsx`:
   - Dropdown/action bar: Native Share (`navigator.share`), Copy Link, **Copy as Markdown (for AI)**, and **Download JSON**.
2. Create `src/components/EquationJsonLd.tsx`:
   - Injects `<script type="application/ld+json">` (`equationToJsonLd`) per equation page.
3. Create `src/components/VariableCalculator.tsx`:
   - Modern accordion card per variable, live calculation via `evaluateFormula`, supports URL search params pre-filling variable values (so users & AI agents can deep-link directly to a computed state like `/equations/$id?a=1&b=-3&c=2`).
4. Create `src/components/EquationChart.tsx`:
   - Chart.js v4 + `react-chartjs-2`, X/Y selectors, Start/End/Ticks (`1..30`), sibling sliders/inputs, reactive Light/Dark chart colors, smooth responsive container.
5. Implement `src/routes/equations/$equationId.tsx`:
   - Clean breadcrumb, equation title, contextual owner/auth actions (Edit, Fork, Delete with accessible confirmation dialog), `ShareButton`, `MathDisplay`, and Tabs (**Variables**, **Description**, **Chart**).
6. Add static AI discoverability files in `public/`:
   - `public/llms.txt`: structured guide explaining ManyEquations, URL patterns (`/?q=...`, `/equations/<id>?<var>=<val>`), Firestore data schema, LaTeX/mathjs conventions, and JSON/Markdown export.
   - `public/robots.txt`: allows standard & AI crawlers cleanly.
7. Write integration tests for Equation View, VariableCalculator (including legacy `Math.sqrt` formulas), and EquationChart.

**Verification:**

- `npm run test:coverage` (>= 80%), `npm run lint`, `npm run build` pass.

---

### Phase 6 — Equation Authoring, Editing, Forking & Variable Editor

**Goal:** Modernize Create/Edit/Fork workflow with TipTap, live KaTeX preview, and live `mathjs` formula validation.

**Tasks:**

1. Create `src/components/RichTextEditor.tsx` (TipTap with clean accessible toolbar).
2. Create `src/components/UnitSelect.tsx` (Quantity + SI Unit combobox backed by `src/data/si-units.json`).
3. Create `src/components/VariableFormModal.tsx`:
   - Accessible modal to add/edit variables with live `MathDisplay` preview and live `evaluateFormula` syntax validation on `toCalc`.
4. Create `src/components/EquationForm.tsx` + routes `src/routes/equations/new.tsx` and `src/routes/equations/$equationId.edit.tsx` (supporting `?fork=true`).
5. Add legacy v1 redirect routes (`/home`, `/equation/$equationId`, `/sign-in`, `/register-user`, `/forgot-password`, `/verify-email-address`) and a clean 404 page.
6. Write integration tests covering Create, Edit, Fork, and VariableFormModal validation.

**Verification:**

- `npm run test:coverage` (>= 80%), `npm run lint`, `npm run knip`, `npm run dupcheck`, `npm run build` pass.

---

### Phase 7 — E2E Tests (Playwright), Auto-GIF Generator & Improved README

**Goal:** Add full Playwright E2E test suite, automated demo GIF recording, and a polished `README.md`.

**Tasks:**

1. Configure `e2e/playwright.config.ts`:
   - Starts Vite dev/preview server with `VITE_DEMO_MODE=true VITE_KEEP_TESTIDS=true` so E2E runs deterministically with zero external network dependencies.
2. Write `e2e/app.spec.ts` covering:
   - Home search & filtering, navigating to an equation, switching tabs (Variables / Description / Chart), computing a variable result, updating chart axes/range, toggling dark/light theme, opening mobile drawer menu, copying AI Markdown, verifying footer version/commit link, and legacy route redirects.
3. Write `e2e/record-demo.spec.ts` + `scripts/generate-gif.sh` (chmod `+x`):
   - Records a smooth ~10–15s 1280×720 walkthrough (search -> open equation -> calculate -> view chart -> toggle dark mode) using Playwright `recordVideo`, then converts `.webm` -> optimized `docs/demo.gif` via `ffmpeg` palette generation.
4. Update `README.md`:
   - Project title, CI/Coverage/License badges, live URL.
   - Embedded `![ManyEquations Demo](docs/demo.gif)`.
   - Feature highlights, Spark-free architecture overview, AI discoverability (`/llms.txt`, JSON-LD, Markdown/JSON export), `mise` quickstart commands, testing/coverage guide, and deployment instructions.

**Verification:**

- `npm run test:e2e` passes cleanly.
- `./scripts/generate-gif.sh` produces `docs/demo.gif`.

---

### Phase 8 — GitHub Actions CI/CD, Secret Scanning & Automated Asset Updates

**Goal:** Automate security scanning, quality gates, testing, Firebase Hosting deployment, and optional auto-generation of favicons & demo GIF.

**Tasks:**

1. Create `.github/workflows/ci.yml` (runs on `push` and `pull_request`):
   - **Job 1 — Secret Scan:** `gitleaks/gitleaks-action@v2` (with `fetch-depth: 0`) to detect any leaked credentials/tokens in code or git history.
   - **Job 2 — Quality & Tests:** `jdx/mise-action@v2` -> `npm ci` -> `npm run lint` (`--max-warnings=0`) -> `npm run format:check` -> `npm run typecheck` -> `npm run knip` -> `npm run dupcheck` -> `npm run test:coverage` (>= 80% enforced) -> `npm run build` -> `./scripts/check-no-testids.sh`.
   - **Job 3 — E2E:** Playwright browsers + `npm run test:e2e` (uploads HTML report artifact on failure).
2. Create `.github/workflows/deploy.yml` (runs on `push` to `master` after CI passes, or `workflow_dispatch`):
   - Builds with production `VITE_FIREBASE_*` repository variables/secrets and `GITHUB_SHA`.
   - Runs `./scripts/check-no-testids.sh`.
   - Deploys to Firebase Hosting (free Spark plan) via `FirebaseExtended/action-hosting-deploy@v0` (`channelId: live`, `projectId: manyequations`, using `FIREBASE_SERVICE_ACCOUNT_MANYEQUATIONS` secret).
   - _(Optional PR previews: can also deploy PR preview channels automatically!)_
3. Create `.github/workflows/assets.yml` (runs on `workflow_dispatch` or when `assets/logo.svg` changes on `master`):
   - Runs `node scripts/generate-favicons.mjs` and `./scripts/generate-gif.sh` (with `ffmpeg` installed on runner).
   - If `public/` favicons or `docs/demo.gif` changed, opens an automated PR or commits with `[skip ci]` so favicons & README GIF stay fresh automatically.
4. Run full local verification suite:
   ```bash
   mise run check
   npm run build
   ./scripts/check-no-testids.sh
   npm run test:e2e
   ```

**Verification:**

- All workflows pass YAML validation and local quality gates pass with 0 warnings, >= 80% coverage, 0 `data-testid`s in `dist/`, and 0 secrets leaked.
