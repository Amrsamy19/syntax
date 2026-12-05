# Syntax — Bilingual Programming Documentation & CMS

A full-stack, bilingual (**English / Arabic RTL**) programming documentation platform built with **Next.js 15 (App Router)**, **Payload v3 CMS**, **Neon PostgreSQL**, and **Shiki**.

## Highlights

- **Payload v3 + Neon PostgreSQL**: Content-modeled collections (`Users`, `Languages`, `Sections`, `Topics`, `Snippets`, `Feedback`) with native drafts/live preview, localization (`en` + `ar`), and on-demand ISR (`revalidatePath`).
- **Interactive Learning Experience**:
  - **Sandboxed JS/TS Code Playground**: Server-side TypeScript transpilation (`/api/transpile`) executed safely inside a sandboxed `iframe` (`sandbox="allow-scripts"`) with live console capture.
  - **Shiki Server Highlighting**: Dual light/dark theme code blocks with zero client-side highlighting overhead.
  - **Micro-Checkpoints & Progress**: End-of-topic quizzes (`CheckpointQuiz`), `"Mark as learned"` progress bars, and persistent `"Was this helpful?"` feedback (`/api/feedback`).
- **Full Bilingual & RTL Support**: Native `/en/...` and `/ar/...` routes with `dir="rtl"`, localized UI copy, and localized Payload fields.
- **Accessible Search & Navigation**: `⌘K` ARIA combobox modal (`/api/search`), focus-trapped mobile drawer, 44×44px touch targets, and WCAG AA (≥ 4.5:1) light/dark tokens.
- **SEO & CI**: Dynamic `sitemap.xml`, `robots.txt`, generated `opengraph-image`, automated `node:test` suite, and GitHub Actions CI.

## Tech Stack

- **Framework**: Next.js 15 (App Router, Server Components, ImageResponse)
- **CMS & Auth**: Payload v3 + Lexical Rich Text
- **Database**: Neon Serverless PostgreSQL (`@payloadcms/db-postgres`)
- **Styling**: Tailwind CSS v4 + CSS custom properties
- **Syntax Highlighting**: Shiki

## Local Setup

```bash
pnpm install
cp .env.example .env # add your Neon DATABASE_URL and PAYLOAD_SECRET
pnpm seed            # seeds admin user, languages, sections, snippets, and 12 EN/AR topics
pnpm dev             # starts on http://localhost:8443
```

- Public Docs: `http://localhost:8443/en` (or `/ar`)
- Payload Admin: `http://localhost:8443/admin`

## Verification

```bash
npx tsc --noEmit
pnpm test
```
