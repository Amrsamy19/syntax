import { NextResponse } from "next/server";
import { checkTranspileRateLimit } from "@/lib/transpileRateLimit";

const MAX_CODE_BYTES = 20 * 1024;
const UPSTREAM_TIMEOUT_MS = 10_000;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkTranspileRateLimit(`compiled:${ip}`);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before running again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json({ error: "Unable to read request body." }, { status: 400 });
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_CODE_BYTES) {
    return NextResponse.json({ error: "Payload exceeds 20 KB limit." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Malformed JSON body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  const { code, language } = body as { code?: unknown; language?: unknown };
  if (typeof code !== "string" || !code.trim()) {
    return NextResponse.json({ error: "Field 'code' must be a non-empty string." }, { status: 400 });
  }
  if (language !== "go" && language !== "rs") {
    return NextResponse.json({ error: "Field 'language' must be 'go' or 'rs'." }, { status: 400 });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    if (language === "go") {
      const res = await fetch("https://go.dev/_/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: 2, body: code, withVet: true }),
        signal: controller.signal,
      });
      if (!res.ok) {
        return NextResponse.json({ error: `Go Playground error (${res.status}).` }, { status: 502 });
      }
      const data = (await res.json()) as {
        Errors?: string;
        Events?: { Message?: string; Kind?: string }[];
      };
      if (data.Errors) {
        return NextResponse.json({ logs: [], error: data.Errors.trim() });
      }
      const stdout = (data.Events || [])
        .map((e) => e.Message || "")
        .join("")
        .split(/\r?\n/)
        .filter((line, idx, arr) => idx < arr.length - 1 || line.length > 0);
      return NextResponse.json({ logs: stdout, error: null });
    }

    const res = await fetch("https://play.rust-lang.org/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: "stable",
        mode: "debug",
        edition: "2021",
        crateType: "bin",
        tests: false,
        code,
        backtrace: false,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      return NextResponse.json({ error: `Rust Playground error (${res.status}).` }, { status: 502 });
    }
    const data = (await res.json()) as {
      success?: boolean;
      stdout?: string;
      stderr?: string;
    };
    if (!data.success) {
      return NextResponse.json({
        logs: [],
        error: (data.stderr || "Rust compilation failed.").trim(),
      });
    }
    const lines = (data.stdout || "")
      .split(/\r?\n/)
      .filter((line, idx, arr) => idx < arr.length - 1 || line.length > 0);
    return NextResponse.json({ logs: lines, error: null });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error && err.name === "AbortError"
            ? "Compiler request timed out."
            : "Failed to reach compiler playground.",
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timer);
  }
}
