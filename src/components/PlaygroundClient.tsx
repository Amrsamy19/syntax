"use client";

import { useEffect, useRef, useState } from "react";
import type { Language, LanguageRecord } from "@/data/docsData";
import { uiCopy, type Locale } from "@/lib/i18n";
import { executeInSandbox } from "@/lib/sandboxRunner";
import { exportCodeSnap } from "@/lib/codeSnap";
import { decodePlaygroundSnippet, encodePlaygroundSnippet } from "@/lib/snippetShare";
import CodeEditor from "./CodeEditor";
import Icon from "./Icon";
import { LanguageBadge } from "./UI";

const DEFAULT_SNIPPETS: Record<Language, string> = {
  js: 'console.log("Hello World");',
  ts: 'const message: string = "Hello World";\nconsole.log(message);',
  py: 'message = "Hello World"\nprint(message)',
};

type PresetItem = {
  id: string;
  label: { en: string; ar: string };
  language: Language;
  code: string;
};

const PLAYGROUND_PRESETS: PresetItem[] = [
  {
    id: "hello",
    label: { en: "Hello World", ar: "مرحباً بالعالم" },
    language: "ts",
    code: DEFAULT_SNIPPETS.ts,
  },
  {
    id: "array-pipeline",
    label: { en: "Array Pipeline", ar: "معالجة المصفوفات" },
    language: "js",
    code: `const prices = [12, 25, 8, 40];\nconst total = prices.filter((p) => p >= 10).map((p) => p * 1.1).reduce((a, b) => a + b, 0);\nconsole.log({ count: prices.length, total: Number(total.toFixed(2)) });`,
  },
  {
    id: "ts-generics",
    label: { en: "TS Generics", ar: "الأنواع العامة TS" },
    language: "ts",
    code: `function firstItem<T>(items: T[]): T | undefined {\n  return items[0];\n}\nconsole.log(firstItem<string>(["alpha", "beta"]));\nconsole.log(firstItem<number>([10, 20, 30]));`,
  },
  {
    id: "py-comprehension",
    label: { en: "Python Comprehensions", ar: "بايثون: القوائم المختصرة" },
    language: "py",
    code: `nums = [1, 2, 3, 4, 5, 6]\nevens = [n * n for n in nums if n % 2 == 0]\nprint("Squares of evens:", evens)`,
  },
];

export default function PlaygroundClient({
  locale,
  languages,
}: {
  locale: Locale;
  languages: LanguageRecord[];
}) {
  const copy = uiCopy[locale];
  const availableLanguages = languages.filter((l) => l.status === "published");
  const [language, setLanguage] = useState<Language>(
    availableLanguages[0]?.shortCode === "ts" ? "ts" : "js"
  );
  const [code, setCode] = useState(DEFAULT_SNIPPETS[language]);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[] | null>(null);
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
    setRunning(true);
    const result = await executeInSandbox(code, language);
    setLogs(result.logs);
    setError(result.error);
    setDurationMs(result.durationMs);
    setRunning(false);
  };

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    if (code === DEFAULT_SNIPPETS[language] || !code.trim()) {
      setCode(DEFAULT_SNIPPETS[nextLang]);
    }
    setLogs(null);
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

  const applyPreset = (presetId: string) => {
    const preset = PLAYGROUND_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setLanguage(preset.language);
    setCode(preset.code);
    setLogs(null);
    setError(null);
    setDurationMs(null);
  };

  return (
    <main id="main-content" className="content-section" style={{ paddingTop: "var(--space-48)" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: "var(--space-16)",
          marginBottom: "var(--space-24)",
        }}
      >
        <div>
          <span className="kicker">{copy.playgroundNav}</span>
          <h1 className="type-h1" style={{ marginTop: "var(--space-8)" }}>
            {copy.playgroundTitle}
          </h1>
          <p
            style={{
              marginTop: "var(--space-8)",
              color: "var(--text-muted)",
              fontSize: "17px",
              maxWidth: 640,
            }}
          >
            {copy.playgroundSubtitle}
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-12)", alignItems: "center" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-8)", fontSize: "13px", color: "var(--text-muted)" }}>
            <span>{copy.presetsLabel}</span>
            <select
              aria-label={copy.presetsLabel}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) applyPreset(e.target.value);
                e.target.value = "";
              }}
              style={{
                minHeight: 44,
                padding: "0 var(--space-12)",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-strong)",
                background: "var(--surface)",
                color: "var(--text)",
                fontSize: "13px",
              }}
            >
              <option value="" disabled>
                {copy.presetsLabel}...
              </option>
              {PLAYGROUND_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label[locale]}
                </option>
              ))}
            </select>
          </label>
          <div
            ref={menuRef}
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--space-12)",
            }}
          >
            <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--text-muted)" }}>
              {copy.playgroundLanguageLabel}
            </span>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={menuOpen}
              aria-label={copy.playgroundLanguageLabel}
              onClick={() => setMenuOpen((v) => !v)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--space-8)",
                padding: "0 var(--space-12) 0 var(--space-8)",
                minHeight: 44,
                minWidth: 168,
                border: "1px solid var(--border-strong)",
                borderRadius: "var(--radius-md)",
                background: "var(--surface)",
                color: "var(--text)",
                fontSize: "14px",
                fontWeight: 500,
              }}
            >
              <LanguageBadge language={language} />
              <span>{activeLangRecord?.name ?? language.toUpperCase()}</span>
              <span style={{ marginInlineStart: "auto", display: "inline-flex", color: "var(--text-muted)" }}>
                <Icon name="chevron-down" size={16} />
              </span>
            </button>

            {menuOpen && (
              <div
                role="listbox"
                aria-label={copy.playgroundLanguageLabel}
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  insetInlineEnd: 0,
                  minWidth: 200,
                  padding: "var(--space-4)",
                  border: "1px solid var(--border-strong)",
                  borderRadius: "var(--radius-md)",
                  background: "var(--surface)",
                  boxShadow: "var(--shadow-popover)",
                  zIndex: 40,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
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
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "var(--space-8)",
                        width: "100%",
                        minHeight: 40,
                        padding: "var(--space-8)",
                        borderRadius: "var(--radius-sm)",
                        background: isSelected ? "var(--surface-2)" : "transparent",
                        color: "var(--text)",
                        fontSize: "14px",
                        fontWeight: isSelected ? 600 : 500,
                        textAlign: "start",
                      }}
                    >
                      <LanguageBadge language={lang.shortCode} />
                      <span>{lang.name}</span>
                      {isSelected && (
                        <span style={{ marginInlineStart: "auto", display: "inline-flex", color: "var(--ts)" }}>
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
        <div className={`code-shell ${language}`} style={{ margin: 0, display: "flex", flexDirection: "column" }}>
          <div className="code-toolbar">
            <span className="filename">playground.{language}</span>
            <div className="code-actions">
              <button type="button" className="copy-button" onClick={() => { setCode(""); setLogs(null); setError(null); setDurationMs(null); }}>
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

          <div
            style={{
              padding: "var(--space-12) var(--space-16)",
              borderTop: "1px solid var(--code-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "var(--space-12)",
            }}
          >
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              {copy.playboxHint}
            </span>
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
        <div
          style={{
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            background: "var(--surface)",
            display: "flex",
            flexDirection: "column",
            minHeight: 340,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              minHeight: 48,
              padding: "0 var(--space-16)",
              borderBottom: "1px solid var(--border)",
              background: "var(--surface-2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: "12px",
              color: "var(--text-muted)",
            }}
          >
            <span>
              {copy.playgroundOutput}
              {durationMs !== null && (
                <span style={{ marginInlineStart: 8, opacity: 0.75 }}>
                  ({copy.ranInMs} {durationMs}ms)
                </span>
              )}
            </span>
            <span className={`lang-badge ${language}`}>{language.toUpperCase()}</span>
          </div>

          <div
            style={{
              padding: "var(--space-16)",
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: "14px",
              lineHeight: 1.75,
              flex: 1,
              direction: "ltr",
              textAlign: "left",
            }}
          >
            {error ? (
              <div
                style={{
                  padding: "var(--space-12)",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--js-soft)",
                  color: "var(--js-dark)",
                }}
              >
                {error}
              </div>
            ) : logs === null ? (
              <span style={{ color: "var(--text-muted)" }}>
                Click &ldquo;{copy.runCode}&rdquo; to see console output here.
              </span>
            ) : logs.length === 0 ? (
              <span style={{ color: "var(--text-muted)" }}>(no console output)</span>
            ) : (
              logs.map((line, i) => {
                const isWarn = line.startsWith("[warn]");
                const isErr = line.startsWith("[err]");
                return (
                  <div
                    key={i}
                    style={{
                      padding: "2px 0",
                      borderBottom: "1px dashed var(--border)",
                      color: isErr ? "var(--js-dark)" : isWarn ? "var(--js)" : "var(--text)",
                    }}
                  >
                    <span style={{ color: "var(--text-muted)", marginRight: 10 }}>&gt;</span>
                    <span style={{ whiteSpace: "pre-wrap" }}>{line}</span>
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
