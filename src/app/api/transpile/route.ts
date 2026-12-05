import { NextResponse } from "next/server";
import ts from "typescript";
import {
  checkTranspileRateLimit,
  getClientIp,
  MAX_TRANSPILE_BYTES,
} from "@/lib/transpileRateLimit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkTranspileRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many transpile requests. Please slow down." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_TRANSPILE_BYTES) {
      return NextResponse.json(
        { error: "Payload exceeds 20 KB limit." },
        { status: 413 }
      );
    }
  }

  let rawText = "";
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_TRANSPILE_BYTES) {
    return NextResponse.json(
      { error: "Payload exceeds 20 KB limit." },
      { status: 413 }
    );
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
  if (typeof code !== "string") {
    return NextResponse.json({ error: "Field 'code' must be a string." }, { status: 400 });
  }
  if (language !== undefined && language !== "js" && language !== "ts" && language !== "tsx") {
    return NextResponse.json(
      { error: "Field 'language' must be 'js', 'ts', or 'tsx'." },
      { status: 400 }
    );
  }

  if (!code.trim()) {
    return NextResponse.json({ code: "" });
  }

  if (language === "js") {
    return NextResponse.json({ code });
  }

  try {
    const result = ts.transpileModule(code, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
        jsx: ts.JsxEmit.React,
        strict: false,
      },
      reportDiagnostics: true,
    });

    const errors = (result.diagnostics || [])
      .filter((d) => d.category === ts.DiagnosticCategory.Error)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));

    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join("\n") }, { status: 400 });
    }

    return NextResponse.json({ code: result.outputText });
  } catch {
    return NextResponse.json({ error: "Transpilation failed." }, { status: 500 });
  }
}
