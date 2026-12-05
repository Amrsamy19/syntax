# Syntax

[![CI](https://github.com/Amrsamy19/syntax/actions/workflows/ci.yml/badge.svg)](https://github.com/Amrsamy19/syntax/actions/workflows/ci.yml)
[![Vitest Coverage](https://img.shields.io/badge/Coverage-39.1%25_V8-277c59)](#testing--ci)
[![Bilingual](https://img.shields.io/badge/Locales-EN_%2B_AR_RTL-3977e9)](#features)

**Syntax** is a bilingual (**English** + **Arabic RTL**) interactive programming documentation platform and sandboxed code playground built with **Next.js 15**, **Payload CMS v3**, **Neon PostgreSQL**, and **Tailwind CSS v4**. Every concept follows a consistent five-part structure paired with live browser execution, coding challenges, visual diagrams, quick cheat sheets, and CodeSnap PNG exports.

---

## Screenshots & Demos

| Live Home Mini-Sandbox (GIF) | Event Loop Visual Diagram (GIF) |
| :---: | :---: |
| ![Home Mini-Sandbox Demo](docs/screenshots/home-sandbox-demo.gif) | ![Event Loop Visual Diagram Demo](docs/screenshots/diagram-demo.gif) |

| Arabic RTL Topic & Visual Diagram | Quick Cheat Sheets & CodeSnap PNG Export |
| :---: | :---: |
| ![Arabic RTL Topic View](docs/screenshots/arabic-rtl-topic.png) | ![Quick Cheat Sheets & CodeSnap](docs/screenshots/cheatsheets-codesnap.png) |

---

## Architecture

```mermaid
flowchart LR
  User["Learner Browser (EN / AR RTL)"] --> Next["Next.js 15 App Router"]
  Next --> Payload["Payload CMS v3 (/admin)"]
  Payload --> Neon["Neon PostgreSQL (tsvector + pg_trgm)"]
  User --> WorkerJS["JS/TS Web Worker (3s timeout, no net/storage)"]
  User --> WorkerPy["Pyodide Web Worker (5s timeout, stdout capture)"]
  User --> Transpile["/api/transpile (20 KB cap, 30 req/min/IP)"]
```

### Data Model (Payload CMS + Neon PostgreSQL)
- **`Languages`**: `javascript`, `typescript`, `python` (localized `en` & `ar`).
- **`Sections`**: 3 tiers per language (`basics`, `intermediate`, `advanced`).
- **`Topics`**: 36 bilingual topics (12 per language) with draft/published versioning, `richText`, `code`, `callout`, `snippetRef`, `checkpoint`, `challenge`, and `diagram` blocks, plus `search_vector_en` / `search_vector_ar` GIN indexes.
- **`Snippets` & `Feedback`**: Reusable playground snippets and "Was this helpful?" ratings.

---

## Features
- **36 Bilingual Topics** across JavaScript, TypeScript, and Python with server-rendered **Shiki** syntax highlighting (light & dark themes).
- **Hardened In-Browser Sandboxes**: Killable Web Workers for JS/TS (3s timeout) and Pyodide Python (5s timeout), 500-line / 16 KB console caps, blocked network/storage, and rate-limited `/api/transpile`. See the full [Sandbox Security Case Study](docs/CASE_STUDY_SANDBOX.md).
- **Interactive Topic Tools**: JS ↔ TS side-by-side Compare Mode, Predict Output check, Coding Challenges with real test assertions, and step-by-step Visual Concept Diagrams (Event Loop, Closures, Type Narrowing).
- **Arabic Full-Text Search (`⌘K`)**: Strips tashkeel/tatweel, unifies alef/ya/taa marbuta forms, and queries Neon `tsvector` + `pg_trgm` via `/api/search`.
- **Dedicated Playground & Cheat Sheets**: Shareable `?s=` snippet links, starter presets, 12 filterable Cheat Sheet cards with print support, and 2x Retina **CodeSnap** PNG exports.
- **Progress & Engagement**: SVG progress rings, daily learning streaks, topic bookmarks, and full RTL mobile/tablet/desktop responsiveness.

---

## Run Locally

1. **Clone & install dependencies**:
   ```bash
   git clone https://github.com/Amrsamy19/syntax.git
   cd syntax
   pnpm install
   ```
2. **Configure environment** (`.env`):
   ```env
   DATABASE_URI=postgresql://...
   PAYLOAD_SECRET=your-secret-key
   ```
3. **Seed Neon PostgreSQL** (36 EN/AR topics, sections, languages):
   ```bash
   npm run seed
   ```
4. **Start the dev server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:8443/en` (or `/ar` for Arabic RTL, `/admin` for Payload CMS).

---

## Testing & CI

Every push and PR to `main` runs [.github/workflows/ci.yml](.github/workflows/ci.yml):
1. **Typecheck**: `npx tsc --noEmit`
2. **Unit & Security Tests with V8 Coverage** (`npm run test:coverage` — **15/15** tests passing across `tests/docs.test.ts`, `tests/security.test.ts`, and `tests/search.test.ts`):
   - Overall measured V8 coverage: **39.06% Stmts / 43.76% Branch / 38.71% Lines** (`96.0%` data, `95.45%` `transpileRateLimit`, `71.05%` `/api/transpile`, `95.23%` `searchEngine`, `100%` `i18n`).
3. **Production Build**: `npx next build`
4. **Playwright E2E** (`npx playwright test` — **8/8** passing): Responsive zero-overflow checks (`320px`, `768px`, `1024px`, `1440px`), JS/TS/Python topics, Arabic RTL, `⌘K` search, `/admin`, Playground, Compare mode, Coding Challenges, Visual Diagrams, Cheat Sheets, and Sandbox Hardening (timeouts, truncation, network/storage isolation).
5. **Lighthouse CI** (`.lighthouserc.json`): Budgets for Performance ≥ 90 and Accessibility ≥ 95 across `/en`, `/ar`, `/en/playground`, and `/en/cheatsheets`.
