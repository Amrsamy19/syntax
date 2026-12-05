"use client";

import Link from "next/link";
import { useState } from "react";
import type { Language } from "@/data/docsData";
import { uiCopy, type Locale } from "@/lib/i18n";
import { executeInSandbox } from "@/lib/sandboxRunner";
import { encodePlaygroundSnippet } from "@/lib/snippetShare";
import CodeEditor from "./CodeEditor";
import Icon from "./Icon";
import { LanguageBadge } from "./UI";

const MINI_EXAMPLES: Record<"js" | "ts" | "py", { label: string; code: string }> = {
  js: {
    label: "JavaScript",
    code: `const items = ["JS", "TS", "PY"];\nconst upper = items.map((x) => \`✨ \${x}\`);\nconsole.log(upper.join("  •  "));`,
  },
  ts: {
    label: "TypeScript",
    code: `type Streak = { days: number; badge: string };\nconst current: Streak = { days: 7, badge: "🔥" };\nconsole.log(\`\${current.badge} \${current.days}-day streak!\`);`,
  },
  py: {
    label: "Python",
    code: `nums = [2, 4, 6, 8]\nsquares = [n * n for n in nums]\nprint("Squares:", squares)`,
  },
};

export default function HomeInteractiveShowcase({ locale }: { locale: Locale }) {
  const copy = uiCopy[locale];
  const [lang, setLang] = useState<"js" | "ts" | "py">("js");
  const [code, setCode] = useState(MINI_EXAMPLES.js.code);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [durationMs, setDurationMs] = useState<number | null>(null);

  const switchLang = (next: "js" | "ts" | "py") => {
    setLang(next);
    setCode(MINI_EXAMPLES[next].code);
    setLogs(null);
    setError(null);
    setDurationMs(null);
  };

  const handleRun = async () => {
    setRunning(true);
    const res = await executeInSandbox(code, lang);
    setLogs(res.logs);
    setError(res.error);
    setDurationMs(res.durationMs);
    setRunning(false);
  };

  const features = [
    {
      icon: "edit" as const,
      title: locale === "ar" ? "شغّل الكود فوراً" : "Run Code Live",
      desc:
        locale === "ar"
          ? "جرّب جافاسكربت وتايب سكربت وبايثون مباشرة في المتصفح."
          : "Tweak and execute JavaScript, TypeScript, and Python safely in your browser.",
      href: `/${locale}/playground`,
    },
    {
      icon: "check" as const,
      title: locale === "ar" ? "تحديات وتوقّع المخرجات" : "Predict & Challenge",
      desc:
        locale === "ar"
          ? "توقّع النتيجة قبل التشغيل واجتز اختبارات حقيقية داخل كل درس."
          : "Guess outputs before running and pass real in-browser test assertions.",
      href: `/${locale}/javascript/basics/functions`,
    },
    {
      icon: "book" as const,
      title: locale === "ar" ? "رسوم توضيحية تفاعلية" : "Visual Diagrams",
      desc:
        locale === "ar"
          ? "تتبّع حلقة الأحداث والإغلاق وتضييق الأنواع خطوة بخطوة."
          : "Step through the Event Loop, Closures, and Type Narrowing interactively.",
      href: `/${locale}/javascript/advanced/promises-and-async`,
    },
    {
      icon: "camera" as const,
      title: locale === "ar" ? "ملخصات وتصدير CodeSnap" : "Cheat Sheets & Snap PNG",
      desc:
        locale === "ar"
          ? "انسخ الملخصات السريعة وصدّر أي كود كصورة احترافية."
          : "Filter quick reference cards and export crisp CodeSnap PNGs.",
      href: `/${locale}/cheatsheets`,
    },
  ];

  const openPlaygroundHref = `/${locale}/playground?s=${encodePlaygroundSnippet({ lang, code })}`;

  return (
    <>
      <section className="content-section languages">
        <div className="section-heading">
          <div>
            <span className="kicker">{copy.homeTryKicker}</span>
            <h2>{copy.homeTryTitle}</h2>
          </div>
          <p>{copy.homeTrySubtitle}</p>
        </div>

        <div className="home-try-grid">
          <div className={`code-shell playground-editor-shell ${lang}`}>
            <div className="code-toolbar">
              <div className="inline-actions-wrap">
                {(["js", "ts", "py"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`copy-button ${lang === item ? "copied" : ""}`}
                    onClick={() => switchLang(item)}
                  >
                    <LanguageBadge language={item} />
                    <span>{MINI_EXAMPLES[item].label}</span>
                  </button>
                ))}
              </div>
              <Link href={openPlaygroundHref} className="copy-button no-underline">
                <Icon name="external-link" size={14} />
                <span>{copy.tryPlayground}</span>
              </Link>
            </div>
            <CodeEditor
              value={code}
              onChange={setCode}
              onRun={handleRun}
              ariaLabel={copy.homeTryTitle}
              minHeight={130}
            />
            <div className="playground-editor-footer">
              <span className="text-xs text-text-muted">{copy.playboxHint}</span>
              <button
                type="button"
                className="btn-primary btn-compact"
                onClick={handleRun}
                disabled={running}
              >
                {running ? (lang === "py" ? copy.loadingPython : copy.runningCode) : copy.runCode}
              </button>
            </div>
          </div>

          <div className="playground-console home-try-console">
            <div className="playground-console-header">
              <span>
                {copy.playgroundOutput}
                {durationMs !== null && (
                  <span className="ms-2 opacity-75">
                    ({copy.ranInMs} {durationMs}ms)
                  </span>
                )}
              </span>
              <span className={`lang-badge ${lang}`}>{lang.toUpperCase()}</span>
            </div>
            <div className="playground-console-body">
              {error ? (
                <div className="playground-console-error">{error}</div>
              ) : logs === null ? (
                <span className="text-text-muted">
                  Click &ldquo;{copy.runCode}&rdquo; to see live output.
                </span>
              ) : logs.length === 0 ? (
                <span className="text-text-muted">(no console output)</span>
              ) : (
                logs.map((line, i) => (
                  <div key={i} className="playground-console-line animate-fade-up">
                    <span className="text-text-muted mr-2.5">&gt;</span>
                    <span className="whitespace-pre-wrap">{line}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="content-section popular">
        <div className="section-heading">
          <div>
            <span className="kicker">{copy.homeFeaturesKicker}</span>
            <h2>{copy.homeFeaturesTitle}</h2>
          </div>
        </div>
        <div className="home-features-grid">
          {features.map((feat) => (
            <Link key={feat.href} href={feat.href} className="home-feature-card no-underline text-inherit">
              <div className="home-feature-icon">
                <Icon name={feat.icon} size={20} />
              </div>
              <h3>{feat.title}</h3>
              <p>{feat.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
