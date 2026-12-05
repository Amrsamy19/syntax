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

type PyodideInstance = {
  setStdout: (opts: { batched: (text: string) => void }) => void;
  setStderr: (opts: { batched: (text: string) => void }) => void;
  runPythonAsync: (code: string) => Promise<unknown>;
};

let pyodidePromise: Promise<PyodideInstance> | null = null;

async function getPyodide(): Promise<PyodideInstance> {
  if (pyodidePromise) return pyodidePromise;

  pyodidePromise = new Promise<PyodideInstance>((resolve, reject) => {
    const win = window as unknown as {
      loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInstance>;
    };

    const init = () => {
      if (!win.loadPyodide) {
        reject(new Error("Pyodide loader unavailable."));
        return;
      }
      win
        .loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" })
        .then(resolve)
        .catch(reject);
    };

    if (win.loadPyodide) {
      init();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
    script.async = true;
    script.onload = init;
    script.onerror = () => reject(new Error("Failed to load Python runtime."));
    document.head.appendChild(script);
  });

  return pyodidePromise;
}

export async function executePythonInBrowser(code: string): Promise<PythonSandboxResult> {
  const start = performance.now();
  if (!code.trim()) {
    return { logs: [], error: null, durationMs: 0 };
  }

  try {
    const pyodide = await getPyodide();
    const logs: string[] = [];
    const errors: string[] = [];
    pyodide.setStdout({ batched: (msg) => logs.push(msg) });
    pyodide.setStderr({ batched: (msg) => errors.push(msg) });

    await pyodide.runPythonAsync(code);
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    if (errors.length > 0) {
      return { logs, error: errors.join("\n"), durationMs };
    }
    return { logs, error: null, durationMs };
  } catch (err) {
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    return {
      logs: [],
      error: err instanceof Error ? err.message : String(err),
      durationMs,
    };
  }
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
  const start = performance.now();
  try {
    const pyodide = await getPyodide();
    const logs: string[] = [];
    pyodide.setStdout({ batched: (msg) => logs.push(msg) });
    pyodide.setStderr({ batched: (msg) => logs.push(`[err] ${msg}`) });

    await pyodide.runPythonAsync(code);
    const testResults: PythonChallengeTestResult[] = [];

    for (const tc of testCases) {
      try {
        await pyodide.runPythonAsync(`assert (${tc.assertion})`);
        testResults.push({ label: tc.label, passed: true });
      } catch (err) {
        testResults.push({
          label: tc.label,
          passed: false,
          detail: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return {
      logs,
      error: null,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      testResults,
    };
  } catch (err) {
    return {
      logs: [],
      error: err instanceof Error ? err.message : String(err),
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      testResults: testCases.map((tc) => ({ label: tc.label, passed: false })),
    };
  }
}
