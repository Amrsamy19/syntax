# Syntax Security Case Study: Hardening an In-Browser Multi-Language Code Sandbox

## Context & Problem Statement

Syntax lets learners edit and run **JavaScript**, **TypeScript**, and **Python** snippets directly inside documentation pages and a dedicated `/[locale]/playground`. Running untrusted user code on the same origin as a documentation app (and its CMS admin session) introduces classic client- and server-side risks: infinite loops freezing the UI, console floods exhausting memory, data exfiltration via `fetch`, cookie/storage theft, and server-side denial of service on the TypeScript transpiler endpoint.

---

## Threat Model

| Attack Vector | Impact | Implemented Control | Verification |
| :--- | :--- | :--- | :--- |
| Infinite loop (`while (true) {}` / `while True: pass`) | Freezes browser tab / main UI thread | Execute JS/TS and Pyodide inside **Web Workers**; call `worker.terminate()` at 3s (JS/TS) / 5s (Python) | Playwright E2E verifies timeout error + responsive page |
| Console flood (`for (;;) console.log(1)`) | Browser OOM or DOM lockup | Cap console output at **500 lines** and **16,000 chars** per run with `... [output truncated]` | Playwright E2E asserts truncation marker |
| Same-origin storage / cookie / DOM theft | Reads user progress, tokens, or CMS session | Web Worker has no `window`, `document`, `localStorage`, or `parent` | Playwright E2E verifies `typeof localStorage === "undefined"` |
| Network exfiltration (`fetch`, `XHR`, `WebSocket`) | Leaks payloads or probes internal endpoints | Shadow/freeze `fetch`, `XMLHttpRequest`, `WebSocket`, `importScripts` to throw in worker + site CSP | Playwright E2E asserts `"Network access is blocked"` |
| `/api/transpile` payload DoS or RCE | Memory spike or server code execution | Strict **20 KB** body cap (`413`), **30 req/min** per-IP rate limit (`429`), schema validation (`400`), `ts.transpileModule` only | Vitest suite (`tests/security.test.ts`) |
| Clickjacking & MIME sniffing | UI redressing on `/admin` or docs | Site-wide `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` | `next.config.mjs` headers config |
| Malicious `?s=` share links | Oversized URLs or reflected XSS | Base64url payload capped at **8,192 chars**, strict `{ lang, code }` schema, plain-text editor rendering | Vitest `snippetShare` validation tests |

---

## What Broke in Version 1

Our initial prototype ran JS/TS inside a hidden `<iframe sandbox="allow-scripts">` and loaded Pyodide directly on `window`:

1. **Main-thread UI freeze on `while (true) {}`:** Even with `sandbox="allow-scripts"` (without `allow-same-origin`), modern browsers often share a renderer process between a parent page and a `srcdoc` iframe. An infinite `while (true) {}` loop inside the iframe starved the parent event loop, preventing our `setTimeout` watchdog from firing and freezing the entire tab.
2. **Unbounded console buffering:** Logging inside a tight loop pushed thousands of strings over `postMessage` before timeout, causing React re-render stalls.
3. **Pyodide could not be interrupted:** Running Pyodide on the main thread meant a runaway Python loop hung the browser indefinitely.
4. **Unprotected `/api/transpile`:** The TypeScript transpile endpoint accepted arbitrary payload sizes with no rate limit or strict field type checks.

---

## How We Fixed It

### 1. Killable Web Workers for JS/TS and Python
Both `src/lib/sandboxRunner.ts` and `src/lib/pythonRunner.ts` now execute code inside isolated **Web Workers** spawned from `Blob` URLs:
- Because a Web Worker runs on a separate OS thread, the parent page's `window.setTimeout` watchdog always fires on time.
- When `SANDBOX_TIMEOUT_MS` (3s) or `PYTHON_TIMEOUT_MS` (5s) elapses, the parent immediately calls `worker.terminate()`, freeing CPU and memory without hanging the UI. For Python, `resetWorker()` discards the hung Pyodide worker and lazily initializes a fresh one on the next run.

### 2. Defense-in-Depth Inside the Worker
Workers already lack `window`, `document`, `localStorage`, and `window.parent`. To prevent network exfiltration, the worker preamble uses `Object.defineProperty(..., { configurable: false })` to replace `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, and `importScripts` with a function that throws `"Network access is blocked in the sandbox."`

Every `console.log`, `warn`, and `error` call passes through `pushLog()`, which stops buffering after **500 lines** or **16,000 characters** and appends `... [output truncated]`.

### 3. Server & Header Hardening
- **`/api/transpile`** (`src/app/api/transpile/route.ts`) checks both `Content-Length` and the actual UTF-8 byte length against `MAX_TRANSPILE_BYTES` (20 KB → `413`), enforces a sliding-window IP rate limiter (30 requests/minute → `429` with `Retry-After`), validates JSON shape (`400`), and calls `ts.transpileModule` strictly without ever executing code on the server.
- **`next.config.mjs`** applies site-wide `Content-Security-Policy` (`frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy`.
- **`src/lib/snippetShare.ts`** enforces strict size limits (`8,192`-char token, `12,000`-char code) and schema validation on `?s=` links; decoded code is never rendered as HTML.

---

## Test & CI Evidence

All controls are continuously verified in `.github/workflows/ci.yml`:
- **Vitest (`tests/security.test.ts`):** Verifies `200` transpile-only behavior (including throwing code that must not execute server-side), `413` on >20 KB bodies, `400` on malformed JSON/types/languages, `429` + `Retry-After` on bursts, and `?s=` token rejection (**80% statement coverage** on `app/api/transpile/route.ts`).
- **Playwright E2E (`tests/e2e.spec.ts`):** Launches `/en/playground` in headless Chromium and executes `while (true) {}`, a 2,000-line log flood, `typeof localStorage`, and `fetch(...)`, asserting exact timeout, truncation, and isolation messages while the page remains interactive.
