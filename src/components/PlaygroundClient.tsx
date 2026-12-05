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

const DEFAULT_SNIPPETS: Partial<Record<Language, string>> = {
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
    code: DEFAULT_SNIPPETS.ts ?? "",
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
  const availableLanguages = languages.filter(
    (l) =>
      l.status === "published" &&
      (l.shortCode === "js" || l.shortCode === "ts" || l.shortCode === "py")
  );
  const [language, setLanguage] = useState<Language>(
    availableLanguages[0]?.shortCode === "ts" ? "ts" : "js"
  );
  const [code, setCode] = useState(DEFAULT_SNIPPETS[language] ?? "");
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
    if (code === (DEFAULT_SNIPPETS[language] ?? "") || !code.trim()) {
      setCode(DEFAULT_SNIPPETS[nextLang] ?? "");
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
    <main id="main-content" className="content-section page-section-top">
      <div className="page-header-row mb-6">
        <div>
          <span className="kicker">{copy.playgroundNav}</span>
          <h1 className="type-h1 mt-2">{copy.playgroundTitle}</h1>
          <p className="page-subtitle">{copy.playgroundSubtitle}</p>
        </div>

        <div className="playground-controls">
          <label className="playground-preset-label">
            <span>{copy.presetsLabel}</span>
            <select
              aria-label={copy.presetsLabel}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) applyPreset(e.target.value);
                e.target.value = "";
              }}
              className="playground-preset-select"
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
            <span className={`lang-badge ${language}`}>{language.toUpperCase()}</span>
          </div>

          <div className="playground-console-body">
            {error ? (
              <div className="playground-console-error">{error}</div>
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
