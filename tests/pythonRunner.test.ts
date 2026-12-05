// @vitest-environment jsdom
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test, vi } from "vitest";
import { executePythonInBrowser, PYTHON_TIMEOUT_MS, runPythonChallenge } from "../src/lib/pythonRunner";

class MockPyWorker {
  static instances: MockPyWorker[] = [];
  static lastCreated: MockPyWorker;
  listeners = new Map<string, Set<(e: unknown) => void>>();
  terminated = false;

  constructor(public url: string) {
    MockPyWorker.instances.push(this);
    MockPyWorker.lastCreated = this;
  }
  addEventListener(type: string, cb: (e: unknown) => void) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type)!.add(cb);
  }
  removeEventListener(type: string, cb: (e: unknown) => void) {
    this.listeners.get(type)?.delete(cb);
  }
  emit(type: string, event: unknown) {
    for (const cb of this.listeners.get(type) ?? []) cb(event);
  }
  postMessage(payload: { id: string }) {
    this.lastId = payload.id;
  }
  lastId = "";
  terminate() {
    this.terminated = true;
  }
}

describe("pythonRunner (Pyodide Web Worker)", () => {
  beforeEach(() => {
    MockPyWorker.instances = [];
    vi.stubGlobal("Worker", MockPyWorker as unknown as typeof Worker);
    vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-py-worker");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("returns empty result for whitespace-only Python", async () => {
    const res = await executePythonInBrowser("   ");
    assert.deepEqual(res.logs, []);
    assert.equal(res.error, null);
  });

  test("executes Python and returns stdout logs", async () => {
    const promise = executePythonInBrowser("print(42)");
    const w = MockPyWorker.instances[MockPyWorker.instances.length - 1];
    w.emit("message", { data: { id: w.lastId, phase: "running" } });
    w.emit("message", { data: { id: w.lastId, logs: ["42"], error: null } });

    const res = await promise;
    assert.deepEqual(res.logs, ["42"]);
    assert.equal(res.error, null);
  });

  test("terminates and resets Pyodide worker on infinite loop timeout", async () => {
    vi.useFakeTimers();
    const promise = executePythonInBrowser("while True: pass");
    const w = MockPyWorker.instances[MockPyWorker.instances.length - 1] ?? MockPyWorker.lastCreated;
    w.emit("message", { data: { id: w.lastId, phase: "running" } });
    await vi.advanceTimersByTimeAsync(PYTHON_TIMEOUT_MS + 10);

    const res = await promise;
    assert.ok(res.error?.includes("timed out"));
    assert.equal(w.terminated, true);
  });

  test("evaluates Python challenge test cases", async () => {
    const promise = runPythonChallenge("x = 10", [{ label: "x == 10", assertion: "x == 10" }]);
    const w = MockPyWorker.instances[MockPyWorker.instances.length - 1];
    w.emit("message", { data: { id: w.lastId, phase: "running" } });
    w.emit("message", {
      data: { id: w.lastId, logs: [], error: null, testResults: [{ label: "x == 10", passed: true }] },
    });

    const res = await promise;
    assert.equal(res.testResults[0].passed, true);
  });
});
