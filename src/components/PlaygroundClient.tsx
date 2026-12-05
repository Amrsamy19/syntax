"use client";

import { useEffect, useRef, useState } from "react";
import type { Language, LanguageRecord } from "@/data/docsData";
import { uiCopy, type Locale } from "@/lib/i18n";
import { executeInSandbox } from "@/lib/sandboxRunner";
import {
  buildHtmlPreviewDoc,
  renderReactPreviewInWorker,
  runInMemorySql,
  type SqlTableResult,
} from "@/lib/previewRunner";
import { exportCodeSnap } from "@/lib/codeSnap";
import { decodePlaygroundSnippet, encodePlaygroundSnippet } from "@/lib/snippetShare";
import CodeEditor from "./CodeEditor";
import Icon from "./Icon";
import { LanguageBadge } from "./UI";

const DEFAULT_SNIPPETS: Record<Language, string> = {
  js: 'console.log("Hello World");',
  ts: 'const message: string = "Hello World";\nconsole.log(message);',
  py: 'message = "Hello World"\nprint(message)',
  react: 'function Greeting({ name }: { name: string }) {\n  return <h1>Hello, {name}!</h1>;\n}',
  next: 'export default async function Page() {\n  return <main>Hello from Next.js App Router</main>;\n}',
  tw: '<div className="flex items-center gap-3 rounded-xl bg-slate-900 p-4 text-white">\n  <span>Tailwind CSS</span>\n</div>',
  html: '<article class="card">\n  <h2>Semantic HTML & CSS</h2>\n</article>',
  go: 'package main\nimport "fmt"\nfunc main() {\n\tfmt.Println("Hello, Go!")\n}',
  rs: 'fn main() {\n    println!("Hello, Rust!");\n}',
  sql: 'SELECT id, title, difficulty\nFROM topics\nWHERE status = \'published\'\nORDER BY "order" ASC;',
};

const FILE_EXTENSIONS: Record<Language, string> = {
  js: "js",
  ts: "ts",
  py: "py",
  react: "tsx",
  next: "tsx",
  tw: "html",
  html: "html",
  go: "go",
  rs: "rs",
  sql: "sql",
};

const TRACK_ORDER: Language[] = ["js", "ts", "py", "go", "rs", "sql", "react", "next", "tw", "html"];
const RUNNABLE_LANGUAGES = new Set<Language>(["js", "ts", "py"]);

export default function PlaygroundClient({
  locale,
  languages,
}: {
  locale: Locale;
  languages: LanguageRecord[];
}) {
  const copy = uiCopy[locale];
  const availableLanguages = TRACK_ORDER.map((code) =>
    languages.find((l) => l.shortCode === code && l.status === "published")
  ).filter((l): l is LanguageRecord => Boolean(l));
  const [language, setLanguage] = useState<Language>(
    availableLanguages[0]?.shortCode === "ts" ? "ts" : "js"
  );
  const [code, setCode] = useState(DEFAULT_SNIPPETS[language] ?? "");
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[] | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [sqlTable, setSqlTable] = useState<SqlTableResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("s");
    if (!token) return;
    const decoded = decodePlaygroundSnippet(token);
    if (decoded) {
      setLanguage(decoded.lang);
      setCode(decoded.code);
    }
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const activeLangRecord =
    availableLanguages.find((l) => l.shortCode === language) ?? availableLanguages[0];

  const handleRun = async () => {
    setError(null);
    setLogs(null);
    setPreviewHtml(null);
    setSqlTable(null);

    if (language === "html" || language === "tw") {
      const start = performance.now();
      setPreviewHtml(buildHtmlPreviewDoc(code, language === "tw"));
      setDurationMs(Math.round(performance.now() - start));
      return;
    }

    if (language === "react" || language === "next") {
      setRunning(true);
      const res = await renderReactPreviewInWorker(code);
      setPreviewHtml(res.html);
      setError(res.error);
      setDurationMs(res.durationMs);
      setRunning(false);
      return;
    }

    if (language === "sql") {
      const res = runInMemorySql(code);
      setLogs(res.logs);
      setSqlTable(res.table);
      setError(res.error);
      setDurationMs(res.durationMs);
      return;
    }

    if (language === "go" || language === "rs") {
      setRunning(true);
      const start = performance.now();
      try {
        const res = await fetch("/api/run-compiled", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, language }),
        });
        const data = (await res.json()) as { logs?: string[]; error?: string | null };
        setLogs(data.logs ?? []);
        setError(data.error ?? (res.ok ? null : "Execution failed."));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to run code.");
      } finally {
        setDurationMs(Math.round(performance.now() - start));
        setRunning(false);
      }
      return;
    }

    if (!RUNNABLE_LANGUAGES.has(language)) {
      setLogs([]);
      setDurationMs(0);
      return;
    }

    setRunning(true);
    const result = await executeInSandbox(code, language);
    setLogs(result.logs);
    setError(result.error);
    setDurationMs(result.durationMs);
    setRunning(false);
  };

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    if (code === (DEFAULT_SNIPPETS[language] ?? "") || !code.trim()) {
      setCode(DEFAULT_SNIPPETS[nextLang] ?? "");
    }
    setLogs(null);
    setPreviewHtml(null);
    setSqlTable(null);
    setError(null);
    setDurationMs(null);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleShare = () => {
    const token = encodePlaygroundSnippet({ lang: language, code });
    const url = new URL(window.location.href);
    url.searchParams.set("s", token);
    window.history.replaceState({}, "", url.toString());
    navigator.clipboard?.writeText(url.toString());
    setShared(true);
    window.setTimeout(() => setShared(false), 1800);
  };

  return (
    <main id="main-content" className="content-section page-section-top">
      <div className="page-header-row mb-6">
        <div>
          <span className="kicker">{copy.playgroundNav}</span>
          <h1 className="type-h1 mt-2">{copy.playgroundTitle}</h1>
          <p className="page-subtitle">{copy.playgroundSubtitle}</p>
        </div>

        <div className="playground-controls">
          <div ref={menuRef} className="playground-lang-menu-wrap">
            <span className="text-sm font-medium text-text-muted">
              {copy.playgroundLanguageLabel}
            </span>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              aria-label={copy.playgroundLanguageLabel}
              onClick={() => setMenuOpen((v) => !v)}
              className="playground-lang-btn"
            >
              <LanguageBadge language={language} />
              <span>{activeLangRecord?.name ?? language.toUpperCase()}</span>
              <span className="ms-auto inline-flex text-text-muted">
                <Icon name="chevron-down" size={16} />
              </span>
            </button>

            {menuOpen && (
              <div
                role="listbox"
                aria-label={copy.playgroundLanguageLabel}
                className="playground-lang-popover"
              >
                {availableLanguages.map((lang) => {
                  const isSelected = lang.shortCode === language;
                  return (
                    <button
                      key={lang.slug}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        handleLanguageChange(lang.shortCode as Language);
                        setMenuOpen(false);
                      }}
                      className={`playground-lang-option ${isSelected ? "selected" : ""}`}
                    >
                      <LanguageBadge language={lang.shortCode} />
                      <span>{lang.name}</span>
                      {isSelected && (
                        <span className="ms-auto inline-flex text-ts">
                          <Icon name="check" size={16} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="playground-grid">
        {/* Left: Highlighted Code Editor */}
        <div className={`code-shell playground-editor-shell ${language}`}>
          <div className="code-toolbar">
            <span className="filename">playground.{FILE_EXTENSIONS[language] ?? language}</span>
            <div className="code-actions">
              <button type="button" className="copy-button" onClick={() => { setCode(""); setLogs(null); setPreviewHtml(null); setSqlTable(null); setError(null); setDurationMs(null); }}>
                <span>{copy.clearCode}</span>
              </button>
              <button
                type="button"
                className={`copy-button ${shared ? "copied" : ""}`}
                onClick={handleShare}
              >
                <Icon name={shared ? "check" : "external-link"} size={16} />
                <span>{shared ? copy.linkCopied : copy.shareSnippet}</span>
              </button>
              <button
                type="button"
                className="copy-button"
                onClick={() =>
                  exportCodeSnap({
                    code,
                    filename: `playground.${language}`,
                    language,
                  })
                }
              >
                <Icon name="camera" size={16} />
                <span>{copy.exportSnap}</span>
              </button>
              <button
                type="button"
                className={`copy-button ${copied ? "copied" : ""}`}
                onClick={handleCopy}
              >
                <Icon name={copied ? "check" : "copy"} size={16} />
                <span>{copied ? copy.copied : copy.copy}</span>
              </button>
            </div>
          </div>

          <CodeEditor
            value={code}
            onChange={setCode}
            onRun={handleRun}
            ariaLabel="Interactive playground editor"
            minHeight={340}
          />

          <div className="playground-editor-footer">
            <span className="text-xs text-text-muted">{copy.playboxHint}</span>
            <button
              type="button"
              className="btn-primary"
              onClick={handleRun}
              disabled={running}
            >
              {running ? (language === "py" ? copy.loadingPython : copy.runningCode) : copy.runCode}
            </button>
          </div>
        </div>

        {/* Right: Console Output */}
        <div className="playground-console">
          <div className="playground-console-header">
            <span>
              {copy.playgroundOutput}
              {durationMs !== null && (
                <span className="ms-2 opacity-75">
                  ({copy.ranInMs} {durationMs}ms)
                </span>
              )}
            </span>
            <LanguageBadge language={language} />
          </div>

          <div className="playground-console-body">
            {error ? (
              <div className="playground-console-error">{error}</div>
            ) : sqlTable !== null ? (
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-border text-text-muted">
                      {sqlTable.columns.map((col) => (
                        <th key={col} className="whitespace-nowrap px-3 py-2 font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sqlTable.rows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={Math.max(1, sqlTable.columns.length)}
                          className="px-3 py-3 text-text-muted"
                        >
                          (0 rows)
                        </td>
                      </tr>
                    ) : (
                      sqlTable.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="border-b border-border/50 last:border-b-0">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="whitespace-nowrap px-3 py-1.5 text-text">
                              {String(cell)}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                <div className="mt-2 px-3 text-xs text-text-muted">
                  ({sqlTable.rows.length} row{sqlTable.rows.length === 1 ? "" : "s"})
                </div>
              </div>
            ) : previewHtml !== null ? (
              <iframe
                sandbox=""
                title="Live UI preview"
                srcDoc={previewHtml}
                className="w-full min-h-[280px] rounded-md border border-border bg-[#141513]"
              />
            ) : logs === null ? (
              <span className="text-text-muted">
                Click &ldquo;{copy.runCode}&rdquo; to see console output here.
              </span>
            ) : logs.length === 0 ? (
              <span className="text-text-muted">(no console output)</span>
            ) : (
              logs.map((line, i) => {
                const isWarn = line.startsWith("[warn]");
                const isErr = line.startsWith("[err]");
                return (
                  <div
                    key={i}
                    className={`playground-console-line ${isErr ? "err" : isWarn ? "warn" : ""}`}
                  >
                    <span className="text-text-muted mr-2.5">&gt;</span>
                    <span className="whitespace-pre-wrap">{line}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
