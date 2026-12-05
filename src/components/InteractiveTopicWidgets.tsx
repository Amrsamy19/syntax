"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ChallengeTestCase,
  Language,
  SectionRecord,
  Token,
  Topic,
} from "@/data/docsData";
import { languageCodeToSlug, templateSections } from "@/data/docsData";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { getLanguageDisplayName, templateSectionLabels, uiCopy, type Locale } from "@/lib/i18n";
import { executeInSandbox, runChallengeInSandbox, type ChallengeSandboxResult } from "@/lib/sandboxRunner";
import { exportCodeSnap } from "@/lib/codeSnap";
import { pushProgressToCloud, syncProgressFromCloud } from "@/lib/progressSync";
import CodeEditor from "./CodeEditor";
import Icon from "./Icon";
import { CodeBlock, LanguageSwitch } from "./UI";

export function HeroSearchButton({ placeholder }: { placeholder: string }) {
  const triggerSearch = () => {
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true })
    );
  };

  return (
    <button type="button" className="hero-search" onClick={triggerSearch}>
      <span>
        <Icon name="search" size={18} />
        <span>{placeholder}</span>
      </span>
      <kbd>⌘K</kbd>
    </button>
  );
}

const STREAK_KEY = "syntax-learning-streak";

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayIso(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function readStreak(): number {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { count?: number; lastDate?: string };
    const today = getTodayIso();
    const yesterday = getYesterdayIso();
    if (parsed.lastDate === today || parsed.lastDate === yesterday) {
      return typeof parsed.count === "number" ? parsed.count : 0;
    }
    return 0;
  } catch {
    return 0;
  }
}

function bumpStreak(): number {
  try {
    const today = getTodayIso();
    const yesterday = getYesterdayIso();
    const raw = localStorage.getItem(STREAK_KEY);
    const parsed = raw ? (JSON.parse(raw) as { count?: number; lastDate?: string }) : null;
    let nextCount = 1;
    if (parsed?.lastDate === today) {
      nextCount = typeof parsed.count === "number" && parsed.count > 0 ? parsed.count : 1;
    } else if (parsed?.lastDate === yesterday) {
      nextCount = (typeof parsed.count === "number" ? parsed.count : 0) + 1;
    }
    localStorage.setItem(STREAK_KEY, JSON.stringify({ count: nextCount, lastDate: today }));
    return nextCount;
  } catch {
    return 0;
  }
}

export function ReadingProgressBar({ language }: { language: Language }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      const pct = Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
      setProgress(pct);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="reading-progress" aria-hidden="true">
      <div
        className={`reading-progress-fill ${language}`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function LanguageProgress({
  language,
  topicSlugs,
  locale = "en",
}: {
  language: Language;
  topicSlugs: string[];
  locale?: Locale;
}) {
  const copy = uiCopy[locale];
  const [learnedCount, setLearnedCount] = useState(0);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const sync = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("syntax-learned-topics") || "[]") as string[];
        const count = topicSlugs.filter((slug) => saved.includes(`${language}:${slug}`)).length;
        setLearnedCount(count);
        setStreak(readStreak());
      } catch {
        setLearnedCount(0);
        setStreak(0);
      }
    };
    sync();
    void syncProgressFromCloud();
    window.addEventListener("syntax-learned-changed", sync);
    return () => window.removeEventListener("syntax-learned-changed", sync);
  }, [language, topicSlugs]);

  const total = topicSlugs.length;
  const pct = total > 0 ? Math.round((learnedCount / total) * 100) : 0;
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;
  const accentColor =
    language === "ts" ? "var(--ts)" : language === "py" ? "var(--py)" : "var(--js)";

  return (
    <div className="progress-row">
      <div className="progress-track-wrap">
        <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true" className="shrink-0">
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="3.5"
          />
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke={accentColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 18 18)"
            className="transition-[stroke-dashoffset] duration-300 ease-out"
          />
          <text
            x="18"
            y="21"
            textAnchor="middle"
            fontSize="9"
            fontWeight="700"
            fill="var(--text)"
          >
            {pct}%
          </text>
        </svg>
        <div className="progress-track" aria-hidden="true">
          <div
            className="h-full transition-[width] duration-200 ease-out"
            style={{
              width: `${pct}%`,
              background: accentColor,
            }}
          />
        </div>
        <span className="progress-label">
          {learnedCount} / {total} {copy.learnedProgressSuffix}
        </span>
      </div>
      {streak > 0 && (
        <span className="streak-badge animate-fade-up">
          <span aria-hidden="true">🔥</span>
          <span>
            {streak} {copy.dayStreak}
          </span>
        </span>
      )}
    </div>
  );
}

export function InteractiveCode({
  language,
  filename,
  jsCode,
  tsCode,
  jsPlain,
  tsPlain,
  jsHtml,
  tsHtml,
  highlightedLines,
  expectedOutput,
  locale = "en",
}: {
  language: Language;
  filename: string;
  jsCode: Token[][];
  tsCode: Token[][];
  jsPlain?: string;
  tsPlain?: string;
  jsHtml?: string;
  tsHtml?: string;
  highlightedLines: number[];
  expectedOutput?: string;
  locale?: Locale;
}) {
  const copy = uiCopy[locale];
  const [activeLang, setActiveLang] = useState<Language>(language);
  const [showOutput, setShowOutput] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftCode, setDraftCode] = useState("");
  const [running, setRunning] = useState(false);
  const [runLogs, setRunLogs] = useState<string[] | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [langPulse, setLangPulse] = useState(false);
  const [predictOpen, setPredictOpen] = useState(false);
  const [prediction, setPrediction] = useState("");
  const [predictStatus, setPredictStatus] = useState<"idle" | "match" | "miss">("idle");
  const [compare, setCompare] = useState(false);

  const isJsOrTs = language === "js" || language === "ts";
  const isRunnable = isJsOrTs || activeLang === "py";
  const canCompare =
    isJsOrTs && Boolean(jsPlain || jsCode.length) && Boolean(tsPlain || tsCode.length);
  const jsText =
    jsPlain ?? jsCode.map((line) => line.map((t) => t.text).join("")).join("\n");
  const tsText =
    tsPlain ?? tsCode.map((line) => line.map((t) => t.text).join("")).join("\n");

  const handleLangChange = (nextLang: Language) => {
    if (nextLang === activeLang) return;
    setActiveLang(nextLang);
    setLangPulse(true);
    window.setTimeout(() => setLangPulse(false), 360);
  };

  const checkUserPrediction = () => {
    if (!expectedOutput) return;
    const norm = (val: string) => val.trim().replace(/\s+/g, " ");
    setPredictStatus(norm(prediction) === norm(expectedOutput) ? "match" : "miss");
  };

  const activeHtml = activeLang === "js" ? jsHtml : tsHtml;
  const activeTokens = activeLang === "js" ? jsCode : tsCode;
  const activePlain =
    (activeLang === "js" ? jsPlain : tsPlain) ??
    activeTokens.map((line) => line.map((t) => t.text).join("")).join("\n");

  useEffect(() => {
    setActiveLang(language);
    setEditing(false);
    setRunLogs(null);
    setRunError(null);
  }, [language]);

  useEffect(() => {
    setDraftCode(activePlain);
    setRunLogs(null);
    setRunError(null);
  }, [activeLang, activePlain]);

  const codeToRun = editing ? draftCode : activePlain;

  const copyPlain = () => {
    if (!codeToRun) return;
    navigator.clipboard?.writeText(codeToRun);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const runInSandbox = async () => {
    if (!codeToRun.trim()) return;
    setRunning(true);
    setRunLogs(null);
    setRunError(null);
    const result = await executeInSandbox(codeToRun, activeLang);
    setRunLogs(result.logs);
    setRunError(result.error);
    setRunning(false);
  };

  return (
    <div>
      {compare && canCompare ? (
        <div className="code-compare-grid animate-fade-up">
          {(["js", "ts"] as const).map((colLang) => {
            const lines = (colLang === "js" ? jsText : tsText).split("\n");
            const otherLines = (colLang === "js" ? tsText : jsText).split("\n");
            return (
              <div key={colLang} className={`code-shell ${colLang} m-0`}>
                <div className="code-toolbar">
                  <span className="filename">
                    {filename}.{colLang}
                  </span>
                  <span className={`lang-badge ${colLang}`}>{colLang.toUpperCase()}</span>
                </div>
                <pre className="compare-pre">
                  <code>
                    {lines.map((line, i) => {
                      const differs = colLang === "ts" && line !== (otherLines[i] ?? "");
                      return (
                        <div key={i} className={`compare-line ${differs ? "diff" : ""}`}>
                          <span className="compare-ln">{i + 1}</span>
                          <span>{line || " "}</span>
                        </div>
                      );
                    })}
                  </code>
                </pre>
              </div>
            );
          })}
        </div>
      ) : editing ? (
        <div className={`code-shell ${activeLang} ${langPulse ? "animate-lang-pulse" : ""}`}>
          <div className="code-toolbar">
            <span className="filename">
              {filename}.{activeLang} (playbox)
            </span>
            <div className="code-actions">
              {isJsOrTs && <LanguageSwitch language={activeLang} onChange={handleLangChange} />}
              <button
                type="button"
                className={`copy-button ${copied ? "copied" : ""}`}
                onClick={copyPlain}
                aria-label={copied ? "Copied code" : "Copy code"}
              >
                <Icon name={copied ? "check" : "copy"} size={16} />
                <span>{copied ? copy.copied : copy.copy}</span>
              </button>
            </div>
          </div>
          <CodeEditor
            value={draftCode}
            onChange={setDraftCode}
            onRun={runInSandbox}
            ariaLabel={`Interactive ${activeLang.toUpperCase()} playbox`}
            minHeight={Math.max(150, draftCode.split("\n").length * 26 + 32)}
          />
          <div className="px-4 pb-2 text-xs text-text-muted">
            {copy.playboxHint}
          </div>
        </div>
      ) : activeHtml ? (
        <div className={`code-shell shiki-shell ${activeLang} ${langPulse ? "animate-lang-pulse" : ""}`}>
          <div className="code-toolbar">
            <span className="filename">
              {filename}.{activeLang}
            </span>
            <div className="code-actions">
              {isJsOrTs && <LanguageSwitch language={activeLang} onChange={handleLangChange} />}
              <button
                type="button"
                className={`copy-button ${copied ? "copied" : ""}`}
                onClick={copyPlain}
                aria-label={copied ? "Copied code" : "Copy code"}
              >
                <Icon name={copied ? "check" : "copy"} size={16} />
                <span>{copied ? copy.copied : copy.copy}</span>
              </button>
            </div>
          </div>
          <div className="shiki-body" dangerouslySetInnerHTML={{ __html: activeHtml }} />
        </div>
      ) : (
        <CodeBlock
          locale={locale}
          language={activeLang}
          filename={filename}
          jsCode={jsCode}
          tsCode={tsCode}
          highlightedLines={highlightedLines}
          showLanguageTabs
          onLanguageChange={handleLangChange}
        />
      )}

      <div className={`interactive-code-actions ${compare && canCompare ? "is-compare" : ""}`}>
        <div className="interactive-code-btns">
          {isRunnable && (
            <button
              type="button"
              className="btn-primary btn-compact"
              onClick={runInSandbox}
              disabled={running}
            >
              {running ? (activeLang === "py" ? copy.loadingPython : copy.runningCode) : copy.runCode}
            </button>
          )}
          {isRunnable && (
            <button
              type="button"
              className="btn-secondary btn-compact"
              onClick={() => {
                setCompare(false);
                setEditing((v) => !v);
              }}
            >
              <Icon name="edit" size={16} />
              <span>{editing ? copy.readMode : copy.tryIt}</span>
            </button>
          )}
          {canCompare && (
            <button
              type="button"
              className="btn-secondary btn-compact"
              onClick={() => {
                setEditing(false);
                setCompare((v) => !v);
              }}
            >
              {compare ? copy.singleMode : copy.compareMode}
            </button>
          )}
          <button
            type="button"
            className="btn-secondary btn-compact"
            onClick={() =>
              exportCodeSnap({
                code: codeToRun,
                filename: `${filename}.${activeLang}`,
                language: activeLang,
              })
            }
          >
            <Icon name="camera" size={14} />
            <span>{copy.exportSnap}</span>
          </button>
          {editing && draftCode !== activePlain && (
            <button
              type="button"
              className="btn-secondary btn-compact"
              onClick={() => {
                setDraftCode(activePlain);
                setRunLogs(null);
                setRunError(null);
              }}
            >
              {copy.resetCode}
            </button>
          )}
          {expectedOutput && (
            <>
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={() => setPredictOpen((v) => !v)}
              >
                {copy.predictOutput}
              </button>
              <button
                type="button"
                className="btn-secondary btn-compact"
                onClick={() => setShowOutput((v) => !v)}
              >
                {showOutput ? copy.hideOutput : copy.showOutput}
              </button>
            </>
          )}
        </div>

        {expectedOutput && predictOpen && (
          <div
            className={`predict-panel animate-fade-up ${
              predictStatus === "match" ? "match animate-celebrate" : predictStatus === "miss" ? "miss" : ""
            }`}
          >
            <div className="interactive-code-btns">
              <input
                type="text"
                value={prediction}
                onChange={(e) => {
                  setPrediction(e.target.value);
                  if (predictStatus !== "idle") setPredictStatus("idle");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") checkUserPrediction();
                }}
                placeholder={copy.predictPlaceholder}
                aria-label={copy.predictOutput}
                className="predict-input"
              />
              <button
                type="button"
                className="btn-secondary action-btn-compact"
                onClick={checkUserPrediction}
              >
                {copy.checkPrediction}
              </button>
            </div>
            {predictStatus !== "idle" && (
              <div
                className={`text-[13px] font-semibold ${
                  predictStatus === "match" ? "text-success" : "text-js-dark"
                }`}
              >
                {predictStatus === "match" ? copy.predictionMatch : copy.predictionMiss}
              </div>
            )}
          </div>
        )}

        {(runLogs !== null || runError) && (
          <div className={`console-inline-box animate-fade-up ${runError ? "error" : ""}`}>
            <div className="text-text-muted mb-1">{copy.playgroundOutput}</div>
            {runError ? (
              <strong className="text-js-dark">{runError}</strong>
            ) : runLogs && runLogs.length > 0 ? (
              runLogs.map((line, i) => <div key={i}>{line}</div>)
            ) : (
              <span className="text-text-muted">(no console output)</span>
            )}
          </div>
        )}

        {expectedOutput && showOutput && (
          <div className="console-inline-box animate-fade-up">
            <span className="text-text-muted me-2">{copy.outputLabel}</span>
            <strong>{expectedOutput}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

export function CheckpointQuiz({
  question,
  options,
  correctIndex,
  explanation,
  locale = "en",
}: {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  locale?: Locale;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const copy = uiCopy[locale];

  return (
    <div className="quiz-card">
      <span className="kicker">{copy.checkUnderstanding}</span>
      <h3 className="type-h3 mt-2 mb-4">{question}</h3>
      <div className="quiz-options">
        {options.map((opt, idx) => {
          const isPicked = picked === idx;
          const isCorrect = idx === correctIndex;
          const statusClass =
            picked !== null && isCorrect ? "correct" : isPicked && !isCorrect ? "wrong" : "";
          return (
            <button
              key={idx}
              type="button"
              className={`btn-secondary quiz-option-btn ${statusClass} ${isPicked && isCorrect ? "animate-celebrate" : ""}`}
              onClick={() => setPicked(idx)}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className="quiz-feedback animate-fade-up">
          <strong className={picked === correctIndex ? "text-success" : "text-js-dark"}>
            {picked === correctIndex ? copy.correctAnswer : copy.incorrectAnswer}
          </strong>
          {explanation}
        </p>
      )}
    </div>
  );
}

export function CodingChallenge({
  title,
  prompt,
  language,
  starterCode,
  solutionCode,
  testCases,
  locale = "en",
}: {
  title: string;
  prompt: string;
  language: Language;
  starterCode: string;
  solutionCode: string;
  testCases: ChallengeTestCase[];
  locale?: Locale;
}) {
  const copy = uiCopy[locale];
  const [code, setCode] = useState(starterCode);
  const [running, setRunning] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [result, setResult] = useState<ChallengeSandboxResult | null>(null);

  useEffect(() => {
    setCode(starterCode);
    setResult(null);
    setShowSolution(false);
  }, [starterCode]);

  const handleRunTests = async () => {
    setRunning(true);
    const res = await runChallengeInSandbox(code, language, testCases);
    setResult(res);
    setRunning(false);
  };

  const allPassed =
    Boolean(result) &&
    !result?.error &&
    result!.testResults.length > 0 &&
    result!.testResults.every((t) => t.passed);

  return (
    <div className="coding-challenge">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="kicker">{copy.challengeKicker}</span>
        <span className={`lang-badge ${language}`}>{language.toUpperCase()}</span>
      </div>
      <h3 className="type-h3 mt-2">{title}</h3>
      <p className="mt-2 mb-4 text-sm text-text-muted">{prompt}</p>

      <div className={`code-shell ${language} mb-3`}>
        <CodeEditor
          value={code}
          onChange={setCode}
          onRun={handleRunTests}
          ariaLabel={title}
          minHeight={Math.max(130, code.split("\n").length * 26 + 24)}
        />
      </div>

      <div className="inline-actions-wrap">
        <button
          type="button"
          className="btn-primary btn-compact"
          onClick={handleRunTests}
          disabled={running}
        >
          {running ? copy.runningTests : copy.runTests}
        </button>
        {code !== starterCode && (
          <button
            type="button"
            className="btn-secondary btn-compact"
            onClick={() => {
              setCode(starterCode);
              setResult(null);
            }}
          >
            {copy.resetCode}
          </button>
        )}
        <button
          type="button"
          className="btn-secondary btn-compact"
          onClick={() => setShowSolution((v) => !v)}
        >
          {showSolution ? copy.hideSolution : copy.showSolution}
        </button>
      </div>

      {showSolution && (
        <pre className="challenge-solution animate-fade-up">
          <code>{solutionCode}</code>
        </pre>
      )}

      {result && (
        <div className={`challenge-results animate-fade-up ${allPassed ? "animate-celebrate" : ""}`}>
          {result.error ? (
            <div className="text-js-dark font-semibold">{result.error}</div>
          ) : (
            <>
              <div className={`font-bold mb-2 ${allPassed ? "text-success" : "text-text"}`}>
                {allPassed ? copy.testsPassed : copy.testsFailed}
              </div>
              <ul className="challenge-test-list">
                {result.testResults.map((tr) => (
                  <li key={tr.label} className={tr.passed ? "passed" : "failed"}>
                    <Icon name={tr.passed ? "check" : "x"} size={14} />
                    <span>{tr.label}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function BookmarkButton({ topicKey, locale = "en" }: { topicKey: string; locale?: Locale }) {
  const [saved, setSaved] = useState(false);
  const copy = uiCopy[locale];

  useEffect(() => {
    const sync = () => {
      try {
        const list = JSON.parse(localStorage.getItem("syntax-bookmarked-topics") || "[]") as string[];
        setSaved(list.includes(topicKey));
      } catch {
        setSaved(false);
      }
    };
    sync();
    void syncProgressFromCloud();
    window.addEventListener("syntax-bookmarks-changed", sync);
    return () => window.removeEventListener("syntax-bookmarks-changed", sync);
  }, [topicKey]);

  const toggle = () => {
    try {
      const list = JSON.parse(localStorage.getItem("syntax-bookmarked-topics") || "[]") as string[];
      const next = saved ? list.filter((k) => k !== topicKey) : [...list, topicKey];
      localStorage.setItem("syntax-bookmarked-topics", JSON.stringify(next));
      setSaved(!saved);
      window.dispatchEvent(new Event("syntax-bookmarks-changed"));
      void pushProgressToCloud();
    } catch {}
  };

  return (
    <button
      type="button"
      className={saved ? "btn-primary" : "btn-secondary"}
      onClick={toggle}
      aria-pressed={saved}
    >
      <Icon name="bookmark" size={16} />
      <span>{saved ? copy.bookmarked : copy.bookmark}</span>
    </button>
  );
}

export function MarkAsLearnedButton({
  topicKey,
  locale = "en",
  nextTopicHref,
  nextTopicTitle,
}: {
  topicKey: string;
  locale?: Locale;
  nextTopicHref?: string;
  nextTopicTitle?: string;
}) {
  const [learned, setLearned] = useState(false);
  const [justCelebrated, setJustCelebrated] = useState(false);
  const copy = uiCopy[locale];

  useEffect(() => {
    const sync = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("syntax-learned-topics") || "[]") as string[];
        setLearned(saved.includes(topicKey));
      } catch {
        setLearned(false);
      }
    };
    sync();
    void syncProgressFromCloud();
    window.addEventListener("syntax-learned-changed", sync);
    return () => window.removeEventListener("syntax-learned-changed", sync);
  }, [topicKey]);

  const toggle = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("syntax-learned-topics") || "[]") as string[];
      const markingLearned = !learned;
      const next = markingLearned ? [...saved, topicKey] : saved.filter((k) => k !== topicKey);
      localStorage.setItem("syntax-learned-topics", JSON.stringify(next));
      setLearned(markingLearned);
      if (markingLearned) {
        bumpStreak();
        setJustCelebrated(true);
        window.setTimeout(() => setJustCelebrated(false), 500);
      }
      window.dispatchEvent(new Event("syntax-learned-changed"));
      void pushProgressToCloud();
    } catch {}
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className={`${learned ? "btn-primary" : "btn-secondary"} ${justCelebrated ? "animate-celebrate" : ""}`}
        onClick={toggle}
        aria-pressed={learned}
      >
        <Icon name="check" size={16} />
        <span>{learned ? copy.learned : copy.markLearned}</span>
      </button>
      {learned && nextTopicHref && nextTopicTitle && (
        <Link
          href={nextTopicHref}
          className="btn-secondary animate-fade-up no-underline text-[13px]"
        >
          <span>
            {copy.nextUp}: {nextTopicTitle} →
          </span>
        </Link>
      )}
    </div>
  );
}

export function TopicInteractiveChrome({
  locale,
  topic,
  sections,
  topics,
}: {
  locale: Locale;
  topic: Topic;
  sections: SectionRecord[];
  topics: Topic[];
}) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tocExpanded, setTocExpanded] = useState(false);
  const [feedback, setFeedback] = useState<"yes" | "no" | null>(null);
  const [learnedKeys, setLearnedKeys] = useState<string[]>([]);
  const browseBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sync = () => {
      try {
        setLearnedKeys(JSON.parse(localStorage.getItem("syntax-learned-topics") || "[]"));
      } catch {
        setLearnedKeys([]);
      }
    };
    sync();
    void syncProgressFromCloud();
    window.addEventListener("syntax-learned-changed", sync);
    return () => window.removeEventListener("syntax-learned-changed", sync);
  }, []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useFocusTrap(drawerRef, drawerOpen, closeDrawer, {
    lockScroll: true,
    returnFocusTo: browseBtnRef,
  });

  const switchLanguage = (nextLang: Language) => {
    const match = topics.find((t) => t.language === nextLang && t.slug === topic.slug);
    if (match) {
      router.push(`/${locale}/${languageCodeToSlug[nextLang]}/${match.sectionSlug}/${match.slug}`);
    } else {
      router.push(`/${locale}/${languageCodeToSlug[nextLang]}`);
    }
  };

  const langSections = Array.from(
    new Map(
      sections
        .filter((s) => s.language === topic.language)
        .sort((a, b) => a.order - b.order)
        .map((s) => [s.slug, s])
    ).values()
  );

  const publishedCount = topics.filter(
    (t) => t.language === topic.language && t.status === "published"
  ).length;

  const copy = uiCopy[locale];
  const secLabels = templateSectionLabels[locale];
  const langLabel = getLanguageDisplayName(topic.language, locale);

  const renderSidebar = (inDrawer = false) => (
    <>
      {inDrawer && (
        <>
          <div className="drawer-heading">
            <strong>{copy.browseDocs}</strong>
            <button type="button" onClick={closeDrawer} aria-label="Close documentation menu">
              <Icon name="x" size={18} />
            </button>
          </div>
          {(topic.language === "js" || topic.language === "ts") && (
            <div className="drawer-language">
              <span>{copy.docLanguageLabel}</span>
              <LanguageSwitch language={topic.language} onChange={switchLanguage} compact />
            </div>
          )}
        </>
      )}

      <button
        type="button"
        className={`sidebar-language ${topic.language}`}
        onClick={() => {
          closeDrawer();
          router.push(`/${locale}/${languageCodeToSlug[topic.language]}`);
        }}
      >
        <span>{topic.language.toUpperCase()}</span>
        <div>
          <strong>{langLabel}</strong>
          <small>
            {publishedCount} {publishedCount === 1 ? copy.topicSingular : copy.topicPlural}
          </small>
        </div>
        <Icon name="chevron-right" size={16} />
      </button>

      <nav aria-label="Documentation sections">
        {langSections.map((sec) => {
          const secTopics = topics
            .filter((t) => t.language === topic.language && t.sectionSlug === sec.slug)
            .sort((a, b) => a.order - b.order);
          if (secTopics.length === 0) return null;
          return (
            <div className="sidebar-section" key={sec.slug}>
              <button type="button" aria-expanded={true}>
                <span>{sec.title}</span>
                <span className="chevron-wrap rotated">
                  <Icon name="chevron-right" size={16} />
                </span>
              </button>
              <div>
                {secTopics.map((item) => {
                  const isLearned = learnedKeys.includes(`${item.language}:${item.slug}`);
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      className={`justify-between ${item.slug === topic.slug ? `active ${topic.language}` : ""}`}
                      onClick={() => {
                        closeDrawer();
                        router.push(
                          `/${locale}/${languageCodeToSlug[topic.language]}/${sec.slug}/${item.slug}`
                        );
                      }}
                    >
                      <span>{item.title}</span>
                      {isLearned && (
                        <span className="text-success inline-flex" aria-label="Learned">
                          <Icon name="check" size={16} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>
    </>
  );

  return {
    browseButton: (
      <>
        <button
          ref={browseBtnRef}
          type="button"
          className="browse-docs-button"
          onClick={() => setDrawerOpen(true)}
        >
          <Icon name="menu" size={18} />
          <span>{copy.browseDocs}</span>
        </button>
        {drawerOpen && (
          <div className="drawer-backdrop" onMouseDown={closeDrawer}>
            <aside
              ref={drawerRef}
              className="mobile-drawer"
              onMouseDown={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile documentation navigation"
            >
              {renderSidebar(true)}
            </aside>
          </div>
        )}
      </>
    ),
    desktopSidebar: (
      <aside className="left-sidebar" aria-label="Documentation sidebar">
        {renderSidebar(false)}
      </aside>
    ),
    languageSwitch: <LanguageSwitch language={topic.language} onChange={switchLanguage} />,
    mobileOnThisPage: (
      <div className={`on-page-bar ${topic.language} ${tocExpanded ? "expanded" : ""}`}>
        <button type="button" onClick={() => setTocExpanded((v) => !v)} aria-expanded={tocExpanded}>
          <span>{copy.onThisPage}</span>
          <span className={`chevron-wrap ${tocExpanded ? "rotated" : ""}`}>
            <Icon name="chevron-right" size={16} />
          </span>
        </button>
        {tocExpanded && (
          <nav aria-label={copy.onThisPage}>
            {templateSections.map((sec) => (
              <a key={sec.key} href={`#${sec.key}`}>
                {secLabels[sec.key]}
              </a>
            ))}
          </nav>
        )}
      </div>
    ),
    desktopToc: (
      <aside className="toc" aria-label={copy.onThisPage}>
        <strong>{copy.onThisPage}</strong>
        {templateSections.map((sec) => (
          <a key={sec.key} href={`#${sec.key}`}>
            {secLabels[sec.key]}
          </a>
        ))}
        <div className="toc-feedback">
          {feedback ? (
            <span>{copy.thanksFeedback}</span>
          ) : (
            <>
              <span>{copy.wasHelpful}</span>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setFeedback("yes");
                    fetch("/api/feedback", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        topicSlug: topic.slug,
                        language: topic.language,
                        helpful: "yes",
                        locale,
                      }),
                    }).catch(() => {});
                  }}
                >
                  {copy.yes}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFeedback("no");
                    fetch("/api/feedback", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        topicSlug: topic.slug,
                        language: topic.language,
                        helpful: "no",
                        locale,
                      }),
                    }).catch(() => {});
                  }}
                >
                  {copy.no}
                </button>
              </div>
            </>
          )}
        </div>
      </aside>
    ),
  };
}
