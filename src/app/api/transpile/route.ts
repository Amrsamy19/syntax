import { NextResponse } from "next/server";
import ts from "typescript";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string; language?: "js" | "ts" };
    const source = typeof body.code === "string" ? body.code : "";
    if (!source.trim()) {
      return NextResponse.json({ code: "" });
    }

    if (body.language === "js") {
      return NextResponse.json({ code: source });
    }

    const result = ts.transpileModule(source, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.None,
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
    return NextResponse.json({ error: "Transpilation failed" }, { status: 500 });
  }
}
