export const PYTHON_TIMEOUT_MS = 5000;
const MAX_PY_LINES = 500;
const MAX_PY_CHARS = 16_000;

export type PythonSandboxResult = {
  logs: string[];
  error: string | null;
  durationMs: number;
};

export type PythonChallengeTestResult = {
  label: string;
  passed: boolean;
  detail?: string;
};

const PYTHON_WORKER_SOURCE = `
  importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");

  var pyodideReady = loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"
  });

  self.onmessage = async function(event) {
    var payload = event.data || {};
    var id = payload.id;
    var code = payload.code || "";
    var testCases = payload.testCases || null;
    var logs = [];
    var totalChars = 0;
    var truncated = false;

    var pushLog = function(line) {
      if (truncated) return;
      if (logs.length >= ${MAX_PY_LINES} || totalChars + line.length > ${MAX_PY_CHARS}) {
        truncated = true;
        logs.push("... [output truncated]");
        return;
      }
      logs.push(line);
      totalChars += line.length;
    };

    try {
      var pyodide = await pyodideReady;
      self.postMessage({ id: id, phase: "running" });

      var errors = [];
      pyodide.setStdout({ batched: function(msg) { pushLog(msg); } });
      pyodide.setStderr({ batched: function(msg) { errors.push(msg); } });

      await pyodide.runPythonAsync(code);

      if (Array.isArray(testCases)) {
        var testResults = [];
        for (var i = 0; i < testCases.length; i++) {
          var tc = testCases[i];
          try {
            await pyodide.runPythonAsync("assert (" + tc.assertion + ")");
            testResults.push({ label: tc.label, passed: true });
          } catch (e) {
            testResults.push({
              label: tc.label,
              passed: false,
              detail: e && e.message ? e.message : String(e)
            });
          }
        }
        self.postMessage({ id: id, logs: logs, error: errors.length ? errors.join("\\n") : null, testResults: testResults });
      } else {
        self.postMessage({ id: id, logs: logs, error: errors.length ? errors.join("\\n") : null });
      }
    } catch (err) {
      self.postMessage({
        id: id,
        logs: logs,
        error: err && err.message ? err.message : String(err),
        testResults: []
      });
    }
  };
`;

let activeWorker: Worker | null = null;
let activeWorkerUrl: string | null = null;

function getOrCreateWorker(): Worker {
  if (activeWorker) return activeWorker;
  const blob = new Blob([PYTHON_WORKER_SOURCE], { type: "application/javascript" });
  activeWorkerUrl = URL.createObjectURL(blob);
  activeWorker = new Worker(activeWorkerUrl);
  return activeWorker;
}

function resetWorker() {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
  if (activeWorkerUrl) {
    URL.revokeObjectURL(activeWorkerUrl);
    activeWorkerUrl = null;
  }
}

function runPythonWorker(
  code: string,
  testCases?: { label: string; assertion: string }[]
): Promise<{
  logs: string[];
  error: string | null;
  durationMs: number;
  testResults: PythonChallengeTestResult[];
}> {
  const start = performance.now();
  return new Promise((resolve) => {
    const worker = getOrCreateWorker();
    const id = `py-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    let execTimer: number | null = null;
    let settled = false;

    const cleanupListeners = () => {
      if (execTimer !== null) window.clearTimeout(execTimer);
      worker.removeEventListener("message", onMessage);
      worker.removeEventListener("error", onError);
    };

    const finish = (result: {
      logs: string[];
      error: string | null;
      durationMs: number;
      testResults: PythonChallengeTestResult[];
    }) => {
      if (settled) return;
      settled = true;
      cleanupListeners();
      resolve(result);
    };

    const startTimeout = () => {
      if (execTimer !== null) return;
      execTimer = window.setTimeout(() => {
        resetWorker();
        finish({
          logs: [],
          error: `Python execution timed out (${PYTHON_TIMEOUT_MS / 1000}s).`,
          durationMs: Math.max(1, Math.round(performance.now() - start)),
          testResults: testCases ? testCases.map((tc) => ({ label: tc.label, passed: false })) : [],
        });
      }, PYTHON_TIMEOUT_MS);
    };

    const onMessage = (event: MessageEvent) => {
      const data = event.data || {};
      if (data.id !== id) return;
      if (data.phase === "running") {
        startTimeout();
        return;
      }
      finish({
        logs: Array.isArray(data.logs) ? data.logs : [],
        error: data.error ? String(data.error) : null,
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        testResults: Array.isArray(data.testResults) ? data.testResults : [],
      });
    };

    const onError = (event: ErrorEvent) => {
      resetWorker();
      finish({
        logs: [],
        error: event.message || "Python worker error.",
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        testResults: testCases ? testCases.map((tc) => ({ label: tc.label, passed: false })) : [],
      });
    };

    worker.addEventListener("message", onMessage);
    worker.addEventListener("error", onError);
    worker.postMessage({ id, code, testCases });
  });
}

export async function executePythonInBrowser(code: string): Promise<PythonSandboxResult> {
  if (!code.trim()) {
    return { logs: [], error: null, durationMs: 0 };
  }
  const res = await runPythonWorker(code);
  return {
    logs: res.logs,
    error: res.error,
    durationMs: res.durationMs,
  };
}

export async function runPythonChallenge(
  code: string,
  testCases: { label: string; assertion: string }[]
): Promise<{
  logs: string[];
  error: string | null;
  durationMs: number;
  testResults: PythonChallengeTestResult[];
}> {
  return runPythonWorker(code, testCases);
}
