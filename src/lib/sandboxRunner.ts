import type { ChallengeTestCase, Language } from "@/data/docsData";
import { executePythonInBrowser, runPythonChallenge } from "./pythonRunner";

export const SANDBOX_TIMEOUT_MS = 3000;
export const MAX_LOG_LINES = 500;
export const MAX_OUTPUT_CHARS = 16_000;

export type SandboxResult = {
  logs: string[];
  error: string | null;
  durationMs: number;
};

export type ChallengeTestResult = {
  label: string;
  passed: boolean;
  detail?: string;
};

export type ChallengeSandboxResult = SandboxResult & {
  testResults: ChallengeTestResult[];
};

async function transpileIfTypeScript(
  code: string,
  language: Language
): Promise<{ runnable: string; error: string | null }> {
  if (language !== "ts") {
    return { runnable: code, error: null };
  }
  const res = await fetch("/api/transpile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language: "ts" }),
  });
  const data = (await res.json()) as { code?: string; error?: string };
  if (!res.ok || data.error) {
    return { runnable: "", error: data.error || "TypeScript error" };
  }
  return { runnable: data.code || "", error: null };
}

function buildWorkerSource({
  code,
  testCases,
}: {
  code: string;
  testCases?: ChallengeTestCase[];
}): string {
  const challengeBlock = testCases
    ? `
      var __results = [];
      ${testCases
        .map(
          (tc) =>
            `try { var __ok = Boolean(${tc.assertion}); __results.push({ label: ${JSON.stringify(
              tc.label
            )}, passed: __ok }); } catch (e) { __results.push({ label: ${JSON.stringify(
              tc.label
            )}, passed: false, detail: e && e.message ? e.message : String(e) }); }`
        )
        .join("\n")}
      self.postMessage({ logs: logs, error: null, testResults: __results });
    `
    : `self.postMessage({ logs: logs, error: null });`;

  return `
    "use strict";
    (function(){
      var MAX_LINES = ${MAX_LOG_LINES};
      var MAX_CHARS = ${MAX_OUTPUT_CHARS};
      var logs = [];
      var totalChars = 0;
      var truncated = false;

      var pushLog = function(line) {
        if (truncated) return;
        if (logs.length >= MAX_LINES || totalChars + line.length > MAX_CHARS) {
          truncated = true;
          logs.push("... [output truncated]");
          return;
        }
        logs.push(line);
        totalChars += line.length;
      };

      var fmt = function(v) {
        if (typeof v === "string") return v;
        try {
          var s = JSON.stringify(v, null, 2);
          return s === undefined ? String(v) : s;
        } catch (e) {
          return String(v);
        }
      };

      console.log = function() {
        pushLog(Array.prototype.slice.call(arguments).map(fmt).join(" "));
      };
      console.warn = function() {
        pushLog("[warn] " + Array.prototype.slice.call(arguments).map(fmt).join(" "));
      };
      console.error = function() {
        pushLog("[err] " + Array.prototype.slice.call(arguments).map(fmt).join(" "));
      };

      var blockedNet = function() {
        throw new Error("Network access is blocked in the sandbox.");
      };
      try { Object.defineProperty(self, "fetch", { value: blockedNet, configurable: false }); } catch (_) { self.fetch = blockedNet; }
      try { Object.defineProperty(self, "XMLHttpRequest", { value: blockedNet, configurable: false }); } catch (_) { self.XMLHttpRequest = blockedNet; }
      try { Object.defineProperty(self, "WebSocket", { value: blockedNet, configurable: false }); } catch (_) { self.WebSocket = blockedNet; }
      try { Object.defineProperty(self, "EventSource", { value: blockedNet, configurable: false }); } catch (_) { self.EventSource = blockedNet; }
      try { Object.defineProperty(self, "importScripts", { value: blockedNet, configurable: false }); } catch (_) { self.importScripts = blockedNet; }
      try { Object.defineProperty(self, "indexedDB", { value: undefined, configurable: false }); } catch (_) {}

      try {
        (new Function(${JSON.stringify(code + (testCases ? "\n;" : ""))} + ${JSON.stringify(
    testCases ? "" : ""
  )}))();
        ${testCases ? "" : "self.postMessage({ logs: logs, error: null });"}
      } catch (err) {
        self.postMessage({
          logs: logs,
          error: err && err.message ? err.message : String(err),
          testResults: []
        });
      }
    })();
  `;
}

function buildCombinedWorkerSource(code: string, testCases?: ChallengeTestCase[]): string {
  if (!testCases) {
    return buildWorkerSource({ code });
  }
  const combined = `${code}\n;\nvar __results = [];\n${testCases
    .map(
      (tc) =>
        `try { var __ok = Boolean(${tc.assertion}); __results.push({ label: ${JSON.stringify(
          tc.label
        )}, passed: __ok }); } catch (e) { __results.push({ label: ${JSON.stringify(
          tc.label
        )}, passed: false, detail: e && e.message ? e.message : String(e) }); }`
    )
    .join("\n")}\nreturn __results;`;

  return `
    "use strict";
    (function(){
      var MAX_LINES = ${MAX_LOG_LINES};
      var MAX_CHARS = ${MAX_OUTPUT_CHARS};
      var logs = [];
      var totalChars = 0;
      var truncated = false;

      var pushLog = function(line) {
        if (truncated) return;
        if (logs.length >= MAX_LINES || totalChars + line.length > MAX_CHARS) {
          truncated = true;
          logs.push("... [output truncated]");
          return;
        }
        logs.push(line);
        totalChars += line.length;
      };

      var fmt = function(v) {
        if (typeof v === "string") return v;
        try {
          var s = JSON.stringify(v, null, 2);
          return s === undefined ? String(v) : s;
        } catch (e) {
          return String(v);
        }
      };

      console.log = function() { pushLog(Array.prototype.slice.call(arguments).map(fmt).join(" ")); };
      console.warn = function() { pushLog("[warn] " + Array.prototype.slice.call(arguments).map(fmt).join(" ")); };
      console.error = function() { pushLog("[err] " + Array.prototype.slice.call(arguments).map(fmt).join(" ")); };

      var blockedNet = function() {
        throw new Error("Network access is blocked in the sandbox.");
      };
      try { Object.defineProperty(self, "fetch", { value: blockedNet, configurable: false }); } catch (_) { self.fetch = blockedNet; }
      try { Object.defineProperty(self, "XMLHttpRequest", { value: blockedNet, configurable: false }); } catch (_) { self.XMLHttpRequest = blockedNet; }
      try { Object.defineProperty(self, "WebSocket", { value: blockedNet, configurable: false }); } catch (_) { self.WebSocket = blockedNet; }
      try { Object.defineProperty(self, "importScripts", { value: blockedNet, configurable: false }); } catch (_) { self.importScripts = blockedNet; }

      try {
        var testResults = (new Function(${JSON.stringify(combined)}))();
        self.postMessage({ logs: logs, error: null, testResults: testResults });
      } catch (err) {
        self.postMessage({
          logs: logs,
          error: err && err.message ? err.message : String(err),
          testResults: []
        });
      }
    })();
  `;
}

function runInIsolatedWorker(
  runnable: string,
  start: number,
  testCases?: ChallengeTestCase[]
): Promise<ChallengeSandboxResult> {
  return new Promise<ChallengeSandboxResult>((resolve) => {
    const source = buildCombinedWorkerSource(runnable, testCases);
    const blob = new Blob([source], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    let settled = false;
    const cleanup = () => {
      URL.revokeObjectURL(url);
      worker.terminate();
    };

    const finish = (result: ChallengeSandboxResult) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(result);
    };

    const timer = window.setTimeout(() => {
      finish({
        logs: [],
        error: `Execution timed out (${SANDBOX_TIMEOUT_MS / 1000}s).`,
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        testResults: testCases ? testCases.map((tc) => ({ label: tc.label, passed: false })) : [],
      });
    }, SANDBOX_TIMEOUT_MS);

    worker.onmessage = (event: MessageEvent) => {
      const data = event.data || {};
      finish({
        logs: Array.isArray(data.logs) ? data.logs : [],
        error: data.error ? String(data.error) : null,
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        testResults: Array.isArray(data.testResults) ? data.testResults : [],
      });
    };

    worker.onerror = (event: ErrorEvent) => {
      finish({
        logs: [],
        error: event.message || "Sandbox execution error.",
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        testResults: testCases ? testCases.map((tc) => ({ label: tc.label, passed: false })) : [],
      });
    };
  });
}

/**
 * Transpiles TypeScript via /api/transpile (when language === "ts"),
 * runs Python in a killable Pyodide Web Worker (when language === "py"),
 * or executes JS/TS inside an isolated Web Worker with timeout and output caps.
 */
export async function executeInSandbox(
  code: string,
  language: Language
): Promise<SandboxResult> {
  const start = performance.now();
  if (!code.trim()) {
    return { logs: [], error: null, durationMs: 0 };
  }

  if (language === "py") {
    return executePythonInBrowser(code);
  }

  const { runnable, error: tsError } = await transpileIfTypeScript(code, language);
  if (tsError) {
    return {
      logs: [],
      error: tsError,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
    };
  }

  const result = await runInIsolatedWorker(runnable, start);
  return {
    logs: result.logs,
    error: result.error,
    durationMs: result.durationMs,
  };
}

/**
 * Runs a coding challenge and evaluates each assertion test case in isolation.
 */
export async function runChallengeInSandbox(
  code: string,
  language: Language,
  testCases: ChallengeTestCase[]
): Promise<ChallengeSandboxResult> {
  const start = performance.now();
  if (language === "py") {
    return runPythonChallenge(code, testCases);
  }

  const { runnable, error: tsError } = await transpileIfTypeScript(code, language);
  if (tsError) {
    return {
      logs: [],
      error: tsError,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      testResults: testCases.map((tc) => ({ label: tc.label, passed: false })),
    };
  }

  return runInIsolatedWorker(runnable, start, testCases);
}
