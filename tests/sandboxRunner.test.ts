// @vitest-environment jsdom
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test, vi } from "vitest";
import { executeInSandbox, runChallengeInSandbox, SANDBOX_TIMEOUT_MS } from "../src/lib/sandboxRunner";

class MockWorker {
  static instances: MockWorker[] = [];
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  terminated = false;

  constructor(public url: string) {
    MockWorker.instances.push(this);
  }
  terminate() {
    this.terminated = true;
  }
}

describe("sandboxRunner (Web Worker isolation)", () => {
  beforeEach(() => {
    MockWorker.instances = [];
    vi.stubGlobal("Worker", MockWorker as unknown as typeof Worker);
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-worker");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("returns empty logs immediately for blank code", async () => {
    const res = await executeInSandbox("   ", "js");
    assert.deepEqual(res.logs, []);
    assert.equal(res.error, null);
    assert.equal(MockWorker.instances.length, 0);
  });

  test("executes JS in Worker and terminates after response", async () => {
    const promise = executeInSandbox('console.log("ok")', "js");
    await new Promise((r) => setTimeout(r, 0));
    const worker = MockWorker.instances[0];
    assert.ok(worker);
    worker.onmessage?.({ data: { logs: ["ok"], error: null } } as MessageEvent);

    const res = await promise;
    assert.deepEqual(res.logs, ["ok"]);
    assert.equal(res.error, null);
    assert.equal(worker.terminated, true);
  });

  test("transpiles TS via /api/transpile and surfaces transpile errors without spawning worker", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({ error: "Type syntax error" }),
      })
    );

    const res = await executeInSandbox("const x: = 1;", "ts");
    assert.equal(res.error, "Type syntax error");
    assert.equal(MockWorker.instances.length, 0);
  });

  test("terminates worker on timeout for infinite loops", async () => {
    vi.useFakeTimers();
    const promise = executeInSandbox("while (true) {}", "js");
    await vi.advanceTimersByTimeAsync(0);
    const worker = MockWorker.instances[0];
    await vi.advanceTimersByTimeAsync(SANDBOX_TIMEOUT_MS + 10);

    const res = await promise;
    assert.ok(res.error?.includes("timed out"));
    assert.equal(worker.terminated, true);
  });

  test("handles worker onerror cleanly", async () => {
    const promise = executeInSandbox("bad()", "js");
    await new Promise((r) => setTimeout(r, 0));
    const worker = MockWorker.instances[0];
    worker.onerror?.({ message: "Worker crashed" } as ErrorEvent);

    const res = await promise;
    assert.equal(res.error, "Worker crashed");
    assert.equal(worker.terminated, true);
  });

  test("runs coding challenge test cases and returns testResults", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ code: "function add(a,b){return a+b;}" }),
      })
    );
    const promise = runChallengeInSandbox("function add(a: number, b: number){return a+b;}", "ts", [
      { label: "add(1,2) === 3", assertion: "add(1,2) === 3" },
    ]);
    await new Promise((r) => setTimeout(r, 10));
    const worker = MockWorker.instances[0];
    worker.onmessage?.({
      data: { logs: [], error: null, testResults: [{ label: "add(1,2) === 3", passed: true }] },
    } as MessageEvent);

    const res = await promise;
    assert.equal(res.testResults.length, 1);
    assert.equal(res.testResults[0].passed, true);
  });
});
