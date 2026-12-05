import type { ChallengeTestCase, Language } from "@/data/docsData";
import { executePythonInBrowser, runPythonChallenge } from "./pythonRunner";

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

/**
 * Transpiles TypeScript via /api/transpile (when language === "ts"),
 * runs Python via lazy Pyodide (when language === "py"), or executes JS/TS
 * safely inside a sandboxed iframe, capturing console output and duration.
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

  return new Promise<SandboxResult>((resolve) => {
    const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.style.display = "none";

    let settled = false;
    const finish = (result: SandboxResult) => {
      if (settled) return;
      settled = true;
      window.removeEventListener("message", onMessage);
      iframe.remove();
      resolve(result);
    };

    const onMessage = (event: MessageEvent) => {
      if (!event.data || event.data.runId !== runId) return;
      finish({
        logs: Array.isArray(event.data.logs) ? event.data.logs : [],
        error: event.data.error ? String(event.data.error) : null,
        durationMs: Math.max(1, Math.round(performance.now() - start)),
      });
    };

    window.addEventListener("message", onMessage);
    window.setTimeout(
      () =>
        finish({
          logs: [],
          error: "Execution timed out (2.5s).",
          durationMs: Math.max(1, Math.round(performance.now() - start)),
        }),
      2500
    );

    const escapedCode = JSON.stringify(runnable);
    iframe.srcdoc = `<script>
      (function(){
        var logs = [];
        var fmt = function(v){
          if (typeof v === "string") return v;
          try {
            var s = JSON.stringify(v, null, 2);
            return s === undefined ? String(v) : s;
          } catch(e) { return String(v); }
        };
        console.log = function(){ logs.push(Array.prototype.slice.call(arguments).map(fmt).join(" ")); };
        console.warn = function(){ logs.push("[warn] " + Array.prototype.slice.call(arguments).map(fmt).join(" ")); };
        console.error = function(){ logs.push("[err] " + Array.prototype.slice.call(arguments).map(fmt).join(" ")); };
        try {
          (new Function(${escapedCode}))();
          parent.postMessage({ runId: ${JSON.stringify(runId)}, logs: logs }, "*");
        } catch (err) {
          parent.postMessage({ runId: ${JSON.stringify(runId)}, error: err && err.message ? err.message : String(err) }, "*");
        }
      })();
    <\/script>`;
    document.body.appendChild(iframe);
  });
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

  return new Promise<ChallengeSandboxResult>((resolve) => {
    const runId = `chg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.style.display = "none";

    let settled = false;
    const finish = (result: ChallengeSandboxResult) => {
      if (settled) return;
      settled = true;
      window.removeEventListener("message", onMessage);
      iframe.remove();
      resolve(result);
    };

    const onMessage = (event: MessageEvent) => {
      if (!event.data || event.data.runId !== runId) return;
      finish({
        logs: Array.isArray(event.data.logs) ? event.data.logs : [],
        error: event.data.error ? String(event.data.error) : null,
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        testResults: Array.isArray(event.data.testResults) ? event.data.testResults : [],
      });
    };

    window.addEventListener("message", onMessage);
    window.setTimeout(
      () =>
        finish({
          logs: [],
          error: "Execution timed out (2.5s).",
          durationMs: Math.max(1, Math.round(performance.now() - start)),
          testResults: testCases.map((tc) => ({ label: tc.label, passed: false })),
        }),
      2500
    );

    const wrappedScript = `${runnable}\n;\nconst __results = [];\n${testCases
      .map(
        (tc) =>
          `try { const __ok = Boolean(${tc.assertion}); __results.push({ label: ${JSON.stringify(
            tc.label
          )}, passed: __ok }); } catch (e) { __results.push({ label: ${JSON.stringify(
            tc.label
          )}, passed: false, detail: e && e.message ? e.message : String(e) }); }`
      )
      .join("\n")}\nreturn __results;`;

    iframe.srcdoc = `<script>
      (function(){
        var logs = [];
        var fmt = function(v){
          if (typeof v === "string") return v;
          try { var s = JSON.stringify(v, null, 2); return s === undefined ? String(v) : s; }
          catch(e) { return String(v); }
        };
        console.log = function(){ logs.push(Array.prototype.slice.call(arguments).map(fmt).join(" ")); };
        console.warn = console.log;
        console.error = console.log;
        try {
          var testResults = (new Function(${JSON.stringify(wrappedScript)}))();
          parent.postMessage({ runId: ${JSON.stringify(runId)}, logs: logs, testResults: testResults }, "*");
        } catch (err) {
          parent.postMessage({
            runId: ${JSON.stringify(runId)},
            logs: logs,
            error: err && err.message ? err.message : String(err),
            testResults: []
          }, "*");
        }
      })();
    <\/script>`;
    document.body.appendChild(iframe);
  });
}
