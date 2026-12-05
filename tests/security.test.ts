import assert from "node:assert/strict";
import { beforeEach, describe, test } from "vitest";
import { POST as transpilePost } from "../src/app/api/transpile/route";
import {
  MAX_TRANSPILE_BYTES,
  RATE_LIMIT_MAX_REQUESTS,
  resetTranspileRateLimit,
} from "../src/lib/transpileRateLimit";
import { decodePlaygroundSnippet, encodePlaygroundSnippet, MAX_SHARE_TOKEN_LENGTH } from "../src/lib/snippetShare";

function makeTranspileReq(body: string, ip = "10.0.0.1") {
  return new Request("http://localhost:8443/api/transpile", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body,
  });
}

describe("Sandbox Security: /api/transpile", () => {
  beforeEach(() => {
    resetTranspileRateLimit();
  });

  test("transpiles valid TS without executing code on server", async () => {
    const res = await transpilePost(
      makeTranspileReq(
        JSON.stringify({
          language: "ts",
          code: 'const x: number = 42;\nthrow new Error("should not execute on server");',
        })
      )
    );
    assert.equal(res.status, 200);
    const data = (await res.json()) as { code: string };
    assert.ok(data.code.includes("const x = 42;"));
  });

  test("rejects oversized payload (> 20 KB) with 413", async () => {
    const oversized = "a".repeat(MAX_TRANSPILE_BYTES + 100);
    const res = await transpilePost(
      makeTranspileReq(JSON.stringify({ language: "ts", code: oversized }))
    );
    assert.equal(res.status, 413);
  });

  test("rejects malformed JSON and invalid fields with 400", async () => {
    const badJson = await transpilePost(makeTranspileReq("{not-json"));
    assert.equal(badJson.status, 400);

    const badCodeType = await transpilePost(
      makeTranspileReq(JSON.stringify({ language: "ts", code: 123 }))
    );
    assert.equal(badCodeType.status, 400);

    const badLang = await transpilePost(
      makeTranspileReq(JSON.stringify({ language: "py", code: "print(1)" }))
    );
    assert.equal(badLang.status, 400);
  });

  test("rate-limits rapid bursts per IP with 429 and Retry-After", async () => {
    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      const ok = await transpilePost(
        makeTranspileReq(JSON.stringify({ language: "ts", code: "const n: number = 1;" }), "203.0.113.9")
      );
      assert.equal(ok.status, 200);
    }

    const blocked = await transpilePost(
      makeTranspileReq(JSON.stringify({ language: "ts", code: "const n: number = 1;" }), "203.0.113.9")
    );
    assert.equal(blocked.status, 429);
    assert.ok(blocked.headers.get("Retry-After"));
  });
});

describe("Sandbox Security: ?s= share payloads", () => {
  test("rejects oversized or malformed share tokens", () => {
    assert.equal(decodePlaygroundSnippet("x".repeat(MAX_SHARE_TOKEN_LENGTH + 1)), null);
    assert.equal(decodePlaygroundSnippet("invalid%%%token"), null);

    const valid = encodePlaygroundSnippet({ lang: "js", code: "console.log(1)" });
    assert.deepEqual(decodePlaygroundSnippet(valid), { lang: "js", code: "console.log(1)" });
  });
});
