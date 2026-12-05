import { SANDBOX_TIMEOUT_MS } from "./sandboxRunner";

const PREVIEW_BASE_CSS = `
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 20px;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
    background: #141513;
    color: #f4f4f1;
    line-height: 1.5;
  }
  h1, h2, h3 { margin: 0 0 8px; font-weight: 700; letter-spacing: -0.02em; }
  p { margin: 0 0 8px; }
  .card {
    padding: 16px 20px;
    border-radius: 12px;
    border: 1px solid rgba(255,255,255,0.12);
    background: #1e201d;
  }
`;

const TAILWIND_MINI_CSS = `
  .flex { display: flex; }
  .grid { display: grid; }
  .inline-flex { display: inline-flex; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .justify-center { justify-content: center; }
  .gap-2 { gap: 0.5rem; }
  .gap-3 { gap: 0.75rem; }
  .gap-4 { gap: 1rem; }
  .p-3 { padding: 0.75rem; }
  .p-4 { padding: 1rem; }
  .p-6 { padding: 1.5rem; }
  .px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
  .py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
  .rounded-lg { border-radius: 0.5rem; }
  .rounded-xl { border-radius: 0.75rem; }
  .rounded-full { border-radius: 9999px; }
  .bg-slate-900 { background-color: #0f172a; }
  .bg-slate-800 { background-color: #1e293b; }
  .bg-blue-600 { background-color: #2563eb; }
  .bg-emerald-600 { background-color: #059669; }
  .text-white { color: #ffffff; }
  .text-slate-300 { color: #cbd5e1; }
  .text-sm { font-size: 0.875rem; }
  .text-lg { font-size: 1.125rem; }
  .font-bold { font-weight: 700; }
  .font-semibold { font-weight: 600; }
  .border { border: 1px solid rgba(255,255,255,0.14); }
`;

export function buildHtmlPreviewDoc(rawCode: string, isTailwind = false): string {
  const normalized = isTailwind ? rawCode.replace(/\bclassName=/g, "class=") : rawCode;
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />
<style>${PREVIEW_BASE_CSS}${isTailwind ? TAILWIND_MINI_CSS : ""}</style>
</head>
<body>${normalized}</body>
</html>`;
}

export async function renderReactPreviewInWorker(
  code: string
): Promise<{ html: string | null; error: string | null; durationMs: number }> {
  const start = performance.now();
  const cleaned = code
    .replace(/^\s*export\s+default\s+async\s+function\s+/gm, "function ")
    .replace(/^\s*export\s+default\s+function\s+/gm, "function ")
    .replace(/^\s*export\s+function\s+/gm, "function ")
    .replace(/^\s*export\s+const\s+/gm, "const ")
    .replace(/^\s*import\s+.*?;\s*$/gm, "");

  let transpiled = "";
  try {
    const res = await fetch("/api/transpile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: cleaned, language: "tsx" }),
    });
    const data = (await res.json()) as { code?: string; error?: string };
    if (!res.ok || data.error) {
      return {
        html: null,
        error: data.error || "TSX compilation failed",
        durationMs: Math.round(performance.now() - start),
      };
    }
    transpiled = data.code || "";
  } catch (err) {
    return {
      html: null,
      error: err instanceof Error ? err.message : "Transpile request failed",
      durationMs: Math.round(performance.now() - start),
    };
  }

  const fnMatch = cleaned.match(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(/);
  const componentName = fnMatch?.[1] ?? null;

  const workerSource = `
    "use strict";
    function esc(s) {
      return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    }
    function renderNode(node) {
      if (node === null || node === undefined || typeof node === "boolean") return "";
      if (Array.isArray(node)) return node.map(renderNode).join("");
      if (typeof node !== "object") return esc(node);
      if (typeof node.tag === "function") return renderNode(node.tag(node.props || {}));
      var attrs = "";
      if (node.props) {
        for (var k in node.props) {
          if (k === "children" || k === "key" || k === "ref") continue;
          var v = node.props[k];
          if (v === undefined || v === null || v === false) continue;
          var attrName = k === "className" ? "class" : k;
          attrs += " " + attrName + '="' + esc(v === true ? "" : v) + '"';
        }
      }
      var voidTags = { br:1, hr:1, img:1, input:1 };
      if (voidTags[node.tag]) return "<" + node.tag + attrs + " />";
      var inner = (node.children || []).map(renderNode).join("");
      return "<" + node.tag + attrs + ">" + inner + "</" + node.tag + ">";
    }
    var React = {
      Fragment: function(p) { return p && p.children ? p.children : ""; },
      createElement: function(tag, props) {
        var children = Array.prototype.slice.call(arguments, 2);
        return { tag: tag, props: props || {}, children: children };
      }
    };
    self.onmessage = async function() {
      try {
        ${transpiled}
        var target = ${componentName ? `typeof ${componentName} === "function" ? ${componentName} : null` : "null"};
        if (!target) {
          self.postMessage({ html: "<p>Define a capitalized React component (e.g. function Greeting() { ... }) to preview it.</p>", error: null });
          return;
        }
        var out = await target({ name: "Syntax" });
        self.postMessage({ html: renderNode(out), error: null });
      } catch (err) {
        self.postMessage({ html: null, error: err && err.message ? err.message : String(err) });
      }
    };
  `;

  return new Promise((resolve) => {
    const blob = new Blob([workerSource], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let settled = false;

    const finish = (html: string | null, error: string | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        html: html ? buildHtmlPreviewDoc(html, true) : null,
        error,
        durationMs: Math.round(performance.now() - start),
      });
    };

    const timer = setTimeout(() => {
      finish(null, `Execution timed out after ${SANDBOX_TIMEOUT_MS / 1000}s`);
    }, SANDBOX_TIMEOUT_MS);

    worker.onmessage = (e: MessageEvent<{ html: string | null; error: string | null }>) => {
      finish(e.data.html, e.data.error);
    };
    worker.onerror = (e) => finish(null, e.message || "Preview worker error");
    worker.postMessage("run");
  });
}

type SqlRow = Record<string, string | number>;

const SAMPLE_TABLES: Record<string, SqlRow[]> = {
  topics: [
    { id: 1, title: "Variables & Constants", language: "js", difficulty: "Beginner", status: "published", order: 1 },
    { id: 2, title: "Type Inference", language: "ts", difficulty: "Beginner", status: "published", order: 2 },
    { id: 3, title: "Async / Await", language: "js", difficulty: "Intermediate", status: "published", order: 3 },
    { id: 4, title: "Generics", language: "ts", difficulty: "Advanced", status: "published", order: 4 },
    { id: 5, title: "List Comprehensions", language: "py", difficulty: "Intermediate", status: "published", order: 5 },
    { id: 6, title: "Draft Feature", language: "rs", difficulty: "Advanced", status: "draft", order: 6 },
  ],
  languages: [
    { id: 1, slug: "javascript", name: "JavaScript", short_code: "js" },
    { id: 2, slug: "typescript", name: "TypeScript", short_code: "ts" },
    { id: 3, slug: "python", name: "Python", short_code: "py" },
    { id: 4, slug: "sql", name: "SQL", short_code: "sql" },
  ],
};

function formatSqlTable(rows: SqlRow[]): string[] {
  if (rows.length === 0) return ["(0 rows returned)"];
  const cols = Object.keys(rows[0]);
  const widths = cols.map((c) =>
    Math.max(c.length, ...rows.map((r) => String(r[c] ?? "").length))
  );
  const pad = (val: string, w: number) => val + " ".repeat(Math.max(0, w - val.length));
  const header = cols.map((c, i) => pad(c, widths[i])).join(" | ");
  const divider = widths.map((w) => "-".repeat(w)).join("-+-");
  const lines = [header, divider];
  for (const r of rows) {
    lines.push(cols.map((c, i) => pad(String(r[c] ?? ""), widths[i])).join(" | "));
  }
  lines.push(`(${rows.length} row${rows.length === 1 ? "" : "s"})`);
  return lines;
}

export type SqlTableResult = {
  columns: string[];
  rows: (string | number)[][];
};

export function runInMemorySql(sql: string): {
  logs: string[];
  table: SqlTableResult | null;
  error: string | null;
  durationMs: number;
} {
  const start = performance.now();
  const normalized = sql.trim().replace(/;+\s*$/, "").replace(/\s+/g, " ");
  if (!normalized) {
    return { logs: [], table: null, error: "Empty SQL query.", durationMs: 0 };
  }

  const match = normalized.match(
    /^SELECT\s+(.+?)\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+([a-zA-Z0-9_"]+?)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i
  );
  if (!match) {
    return {
      logs: [],
      table: null,
      error: "In-browser SQL supports SELECT ... FROM <topics|languages> [WHERE col = 'val'] [ORDER BY col ASC|DESC] [LIMIT n].",
      durationMs: Math.round(performance.now() - start),
    };
  }

  const [, colsPart, tableNameRaw, whereClause, orderColRaw, orderDirRaw, limitRaw] = match;
  const tableName = tableNameRaw.toLowerCase();
  const sourceRows = SAMPLE_TABLES[tableName];
  if (!sourceRows) {
    return {
      logs: [],
      table: null,
      error: `Unknown table "${tableNameRaw}". Available sample tables: ${Object.keys(SAMPLE_TABLES).join(", ")}.`,
      durationMs: Math.round(performance.now() - start),
    };
  }

  let rows = [...sourceRows];

  if (whereClause) {
    const cond = whereClause.match(/^([a-zA-Z_][a-zA-Z0-9_"]*)\s*=\s*(.+)$/);
    if (cond) {
      const col = cond[1].replace(/"/g, "");
      const rawVal = cond[2].trim().replace(/^'(.*)'$/, "$1");
      rows = rows.filter((r) => String(r[col] ?? "") === rawVal);
    }
  }

  if (orderColRaw) {
    const col = orderColRaw.replace(/"/g, "");
    const desc = orderDirRaw?.toUpperCase() === "DESC";
    rows.sort((a, b) => {
      const av = a[col];
      const bv = b[col];
      const cmp =
        typeof av === "number" && typeof bv === "number"
          ? av - bv
          : String(av ?? "").localeCompare(String(bv ?? ""));
      return desc ? -cmp : cmp;
    });
  }

  if (limitRaw) {
    rows = rows.slice(0, Math.max(0, Number(limitRaw)));
  }

  const selectedCols =
    colsPart.trim() === "*"
      ? Object.keys(sourceRows[0] ?? {})
      : colsPart.split(",").map((c) => c.trim().replace(/"/g, ""));

  const projected = rows.map((r) => {
    const out: SqlRow = {};
    for (const c of selectedCols) {
      out[c] = r[c] ?? "";
    }
    return out;
  });

  return {
    logs: formatSqlTable(projected),
    table: {
      columns: selectedCols,
      rows: projected.map((r) => selectedCols.map((c) => r[c] ?? "")),
    },
    error: null,
    durationMs: Math.round(performance.now() - start),
  };
}
