import assert from "node:assert/strict";
import { afterEach, describe, test, vi } from "vitest";
import { POST as runCompiledPost } from "../src/app/api/run-compiled/route";
import {
  buildHtmlPreviewDoc,
  renderReactPreviewInWorker,
  runInMemorySql,
} from "../src/lib/previewRunner";

describe("Preview & SQL Runner", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("runInMemorySql queries, filters, sorts, and returns structured table", () => {
    const res = runInMemorySql(
      `SELECT id, title, difficulty FROM topics WHERE status = 'published' ORDER BY "order" ASC LIMIT 2;`
    );
    assert.equal(res.error, null);
    assert.ok(res.table);
    assert.deepEqual(res.table.columns, ["id", "title", "difficulty"]);
    assert.equal(res.table.rows.length, 2);
    assert.equal(res.table.rows[0][1], "Variables & Constants");

    const unknown = runInMemorySql("SELECT * FROM nonexistent;");
    assert.ok(unknown.error?.includes("Unknown table"));

    const invalid = runInMemorySql("DROP TABLE topics;");
    assert.ok(invalid.error?.includes("In-browser SQL supports"));
  });

  test("buildHtmlPreviewDoc builds CSP-isolated HTML and converts className for Tailwind", () => {
    const doc = buildHtmlPreviewDoc('<div className="flex p-4">Hi</div>', true);
    assert.ok(doc.includes('class="flex p-4"'));
    assert.ok(doc.includes("default-src 'none'"));
  });

  test("renderReactPreviewInWorker transpiles TSX and renders via isolated Worker", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          code: 'function Greeting({ name }) { return React.createElement("h1", null, "Hi ", name); }',
        }),
      })
    );
    vi.stubGlobal("URL", {
      createObjectURL: () => "blob:mock-react",
      revokeObjectURL: () => {},
    });

    class MockWorker {
      onmessage: ((e: MessageEvent<{ html: string | null; error: string | null }>) => void) | null =
        null;
      postMessage() {
        setTimeout(() => {
          this.onmessage?.({
            data: { html: "<h1>Hi Syntax</h1>", error: null },
          } as MessageEvent<{ html: string | null; error: string | null }>);
        }, 5);
      }
      terminate() {}
    }
    vi.stubGlobal("Worker", MockWorker);

    const res = await renderReactPreviewInWorker(
      "export default function Greeting({ name }: { name: string }) { return <h1>Hi {name}</h1>; }"
    );
    assert.equal(res.error, null);
    assert.ok(res.html?.includes("<h1>Hi Syntax</h1>"));
  });
});

describe("/api/run-compiled", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("validates payloads and executes Go and Rust via upstream playgrounds", async () => {
    const badLang = await runCompiledPost(
      new Request("http://localhost/api/run-compiled", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.1" },
        body: JSON.stringify({ language: "py", code: "print(1)" }),
      })
    );
    assert.equal(badLang.status, 400);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ Errors: "", Events: [{ Message: "Hello, Go!\n" }] }),
      })
    );
    const goRes = await runCompiledPost(
      new Request("http://localhost/api/run-compiled", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.2" },
        body: JSON.stringify({ language: "go", code: 'package main\nfunc main() {}' }),
      })
    );
    assert.equal(goRes.status, 200);
    const goData = (await goRes.json()) as { logs: string[]; error: string | null };
    assert.deepEqual(goData.logs, ["Hello, Go!"]);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ success: true, stdout: "Hello, Rust!\n", stderr: "" }),
      })
    );
    const rsRes = await runCompiledPost(
      new Request("http://localhost/api/run-compiled", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.3" },
        body: JSON.stringify({ language: "rs", code: 'fn main() {}' }),
      })
    );
    assert.equal(rsRes.status, 200);
    const rsData = (await rsRes.json()) as { logs: string[]; error: string | null };
    assert.deepEqual(rsData.logs, ["Hello, Rust!"]);
  });
});
