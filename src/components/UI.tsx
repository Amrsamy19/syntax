"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { difficultyLabels, uiCopy, type Locale } from "@/lib/i18n";
import { buildHighlightedSegments, normalizeSearchText } from "@/lib/searchNormalize";
import Icon from "./Icon";
import TechIcon from "./TechIcon";
import {
  languageCodeToSlug,
  type DifficultyLevel,
  type Language,
  type LanguageRecord,
  type SectionRecord,
  type Token,
  type Topic,
} from "../data/docsData";

export type AppRoute =
  | { kind: "home" }
  | { kind: "language"; language: LanguageRecord["slug"] }
  | { kind: "topic"; language: Language; sectionSlug: string; topicSlug: string }
  | { kind: "admin" }
  | { kind: "not-found"; path: string };

export function RouteAnnotation({ pattern, example }: { pattern: string; example?: string }) {
  return (
    <div className="route-annotation" aria-label="Route pattern annotation">
      <span>Route</span>
      <strong>{pattern}</strong>
      {example && <span>({example})</span>}
    </div>
  );
}

export function DifficultyBadge({ level, locale = "en" }: { level: DifficultyLevel; locale?: Locale }) {
  return <span className={`difficulty ${level.toLowerCase()}`}>{difficultyLabels[locale][level]}</span>;
}

export function LanguageBadge({ language }: { language: Language }) {
  return (
    <span className={`lang-badge ${language}`} aria-label={language.toUpperCase()} title={language.toUpperCase()}>
      <TechIcon language={language} size={16} />
    </span>
  );
}

export function StatusBadge({ status }: { status: "draft" | "published" }) {
  return (
    <span className={`difficulty ${status === "draft" ? "advanced" : ""}`}>
      {status === "draft" ? "Draft" : "Published"}
    </span>
  );
}

export function LanguageSwitch({
  language,
  onChange,
  compact = false,
}: {
  language: Language;
  onChange: (language: Language) => void;
  compact?: boolean;
}) {
  return (
    <div className={`language-switch ${compact ? "compact" : ""}`} role="group" aria-label="Documentation language">
      <button
        type="button"
        className={language === "js" ? "active js" : ""}
        onClick={() => onChange("js")}
        aria-pressed={language === "js"}
      >
        JS
      </button>
      <button
        type="button"
        className={language === "ts" ? "active ts" : ""}
        onClick={() => onChange("ts")}
        aria-pressed={language === "ts"}
      >
        TS
      </button>
    </div>
  );
}

export function CodeBlock({
  language,
  filename,
  jsCode,
  tsCode,
  highlightedLines = [],
  showLanguageTabs = false,
  onLanguageChange,
  initialCopied = false,
  locale = "en",
}: {
  language: Language;
  filename: string;
  jsCode: Token[][];
  tsCode: Token[][];
  highlightedLines?: number[];
  showLanguageTabs?: boolean;
  onLanguageChange?: (lang: Language) => void;
  initialCopied?: boolean;
  locale?: Locale;
}) {
  const labels = uiCopy[locale];
  const [copied, setCopied] = useState(initialCopied);
  const lines = language === "js" ? jsCode : tsCode;
  const plainCode = lines.map((line) => line.map((t) => t.text).join("")).join("\n");

  const copy = () => {
    navigator.clipboard?.writeText(plainCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className={`code-shell ${language}`}>
      <div className="code-toolbar">
        <span className="filename">{filename}.{language}</span>
        <div className="code-actions">
          {showLanguageTabs && onLanguageChange && (
            <LanguageSwitch language={language} onChange={onLanguageChange} />
          )}
          <button
            type="button"
            className={`copy-button ${copied ? "copied" : ""}`}
            onClick={copy}
            aria-label={copied ? "Copied code" : "Copy code"}
          >
            <Icon name={copied ? "check" : "copy"} size={16} />
            <span>{copied ? labels.copied : labels.copy}</span>
          </button>
        </div>
      </div>
      <pre>
        <code>
          {lines.map((line, index) => (
            <span key={index} className={highlightedLines.includes(index + 1) ? "line-highlighted" : ""}>
              <i>{index + 1}</i>
              <em>
                {line.length
                  ? line.map((token, tokenIndex) => (
                      <b className={token.kind || ""} key={tokenIndex}>
                        {token.text}
                      </b>
                    ))
                  : " "}
              </em>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export function Callout({
  type,
  title,
  children,
}: {
  type: "tip" | "gotcha" | "note";
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={`callout ${type}`}>
      <span className="callout-icon">
        <Icon name={type === "tip" ? "check" : "info"} size={16} />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </div>
  );
}

export function LanguageCard({
  language,
  publishedCount,
  onClick,
}: {
  language: LanguageRecord;
  publishedCount?: number;
  onClick?: () => void;
}) {
  const isSoon = language.status === "coming-soon";
  return (
    <button
      type="button"
      className={`language-card ${language.shortCode} ${isSoon ? "coming-soon" : ""}`}
      onClick={onClick}
    >
      <div className="language-top">
        <span className="language-icon">{language.shortCode.toUpperCase()}</span>
        {isSoon ? (
          <span className="soon-label">Coming soon</span>
        ) : (
          <span className="card-arrow">
            <Icon name="arrow-right" size={18} />
          </span>
        )}
      </div>
      <div>
        <h3>{language.name}</h3>
        <p>{language.description}</p>
      </div>
      <div className="card-meta">
        <span>
          <Icon name="book" size={16} />{" "}
          {isSoon
            ? "In progress"
            : `${publishedCount ?? 0} ${publishedCount === 1 ? "topic" : "topics"}`}
        </span>
      </div>
    </button>
  );
}

export function TopicCard({
  topic,
  sectionTitle,
  onClick,
}: {
  topic: Topic;
  sectionTitle: string;
  onClick: () => void;
}) {
  return (
    <button type="button" className="topic-card" onClick={onClick}>
      <span className={`topic-line ${topic.language}`} />
      <div className="topic-card-top">
        <DifficultyBadge level={topic.difficulty} />
        <Icon name="arrow-right" size={16} />
      </div>
      <h3>{topic.title}</h3>
      <p>{topic.summary}</p>
      <span className="lesson-count">{sectionTitle}</span>
    </button>
  );
}

export function Header({
  route,
  theme,
  setTheme,
  openSearch,
  navigate,
  mobileOpen,
  toggleMenu,
}: {
  route: AppRoute;
  theme: string;
  setTheme: (value: string) => void;
  openSearch: () => void;
  navigate: (path: string) => void;
  mobileOpen: boolean;
  toggleMenu: () => void;
}) {
  return (
    <header className="site-header">
      <button type="button" className="brand" onClick={() => navigate("/")} aria-label="Syntax home">
        <span className="brand-mark">&lt;/&gt;</span>
        <span>syntax</span>
      </button>
      <nav className="desktop-nav" aria-label="Main navigation">
        <button
          type="button"
          className={route.kind === "home" ? "active" : ""}
          onClick={() => navigate("/")}
        >
          Docs
        </button>
        <button
          type="button"
          className={route.kind === "language" && route.language === "javascript" ? "active" : ""}
          onClick={() => navigate("/javascript")}
        >
          JavaScript
        </button>
        <button
          type="button"
          className={route.kind === "language" && route.language === "typescript" ? "active" : ""}
          onClick={() => navigate("/typescript")}
        >
          TypeScript
        </button>
      </nav>
      <div className="header-actions">
        <button type="button" className="header-search" onClick={openSearch}>
          <Icon name="search" size={16} />
          <span>Search docs...</span>
          <kbd>⌘K</kbd>
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={`Use ${theme === "dark" ? "light" : "dark"} theme`}
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
        </button>
        <button
          type="button"
          className="icon-button mobile-menu"
          onClick={toggleMenu}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          <Icon name={mobileOpen ? "x" : "menu"} size={20} />
        </button>
      </div>
    </header>
  );
}

export function Footer({ navigate }: { navigate: (path: string) => void }) {
  return (
    <footer className="site-footer">
      <button type="button" className="brand" onClick={() => navigate("/")}>
        <span className="brand-mark">&lt;/&gt;</span>
        <span>syntax</span>
      </button>
      <p>Programming, explained simply.</p>
      <div className="footer-links">
        <button type="button" onClick={() => navigate("/")}>Home</button>
        <button type="button" onClick={() => navigate("/javascript")}>JavaScript</button>
        <button type="button" onClick={() => navigate("/typescript")}>TypeScript</button>
        <button type="button" onClick={() => navigate("/python")}>Python</button>
        <button type="button" onClick={() => navigate("/admin")}>Admin</button>
        <button type="button" onClick={() => navigate("/javascript/the-basics/does-not-exist")}>404 Demo</button>
      </div>
      <span>© 2026 Syntax</span>
    </footer>
  );
}

export function Toast({
  message,
  variant = "info",
  onDismiss,
}: {
  message: string;
  variant?: "info" | "success";
  onDismiss?: () => void;
}) {
  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className={`toast ${variant}`}>
        <span className="toast-icon">
          <Icon name={variant === "success" ? "check" : "info"} size={18} />
        </span>
        <span>{message}</span>
        {onDismiss && (
          <button
            type="button"
            className="icon-button ms-auto min-w-8 min-h-8"
            onClick={onDismiss}
            aria-label="Dismiss notification"
          >
            <Icon name="x" size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

export function Highlight({ text, query }: { text: string; query: string }) {
  const segments = buildHighlightedSegments(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.highlight ? <mark key={i}>{seg.text}</mark> : <span key={i}>{seg.text}</span>
      )}
    </>
  );
}

export function SearchModal({
  topics,
  sections,
  close,
  navigateToTopic,
  initialQuery = "",
  locale = "en",
}: {
  topics: Topic[];
  sections: SectionRecord[];
  close: () => void;
  navigateToTopic: (topic: Topic) => void;
  initialQuery?: string;
  locale?: Locale;
}) {
  const copy = uiCopy[locale];
  const jsLabel = locale === "ar" ? "جافاسكربت" : "JavaScript";
  const tsLabel = locale === "ar" ? "تايب سكربت" : "TypeScript";
  const [query, setQuery] = useState(initialQuery);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Never show draft topics in public search
  const publishedTopics = useMemo(
    () => topics.filter((t) => t.status === "published"),
    [topics]
  );

  const getSectionTitle = (topic: Topic) =>
    sections.find((s) => s.language === topic.language && s.slug === topic.sectionSlug)?.title ??
    topic.sectionSlug;

  const suggestedTopics = useMemo(
    () => publishedTopics.slice(0, 3),
    [publishedTopics]
  );

  const localResults = useMemo(() => {
    const q = normalizeSearchText(query);
    if (!q) return [];
    const tokens = q.split(" ").filter(Boolean);
    return publishedTopics.filter((item) => {
      const secTitle = getSectionTitle(item);
      const hay = normalizeSearchText(
        `${item.title} ${item.summary} ${secTitle} ${languageCodeToSlug[item.language]} ${item.slug}`
      );
      return tokens.every((tok) => hay.includes(tok));
    });
  }, [query, publishedTopics, sections]);

  const [remoteResults, setRemoteResults] = useState<Topic[] | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setRemoteResults(null);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}&locale=${locale}`, {
        signal: controller.signal,
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { results?: Topic[] } | null) => {
          if (data && Array.isArray(data.results)) {
            setRemoteResults(data.results);
          }
        })
        .catch(() => {});
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, locale]);

  const results = remoteResults ?? localResults;

  const orderedItems = query.trim() ? results : suggestedTopics;
  const activeItem = orderedItems[selectedIndex];
  const activeOptionId = activeItem ? `search-opt-${activeItem.language}-${activeItem.slug}` : undefined;

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Restore focus to trigger on close
  useEffect(() => {
    const previousActive = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    return () => {
      previousActive?.focus?.();
    };
  }, []);

  // Keyboard navigation + focus trap
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowDown" && orderedItems.length > 0) {
        event.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % orderedItems.length);
      } else if (event.key === "ArrowUp" && orderedItems.length > 0) {
        event.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + orderedItems.length) % orderedItems.length);
      } else if (event.key === "Enter" && orderedItems[selectedIndex]) {
        event.preventDefault();
        navigateToTopic(orderedItems[selectedIndex]);
        close();
      } else if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'input, button, [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [close, navigateToTopic, orderedItems, selectedIndex]);

  const openItem = (item: Topic) => {
    navigateToTopic(item);
    close();
  };

  const renderGroup = (language: Language, label: string) => {
    const group = results.filter((item) => item.language === language);
    if (!group.length) return null;
    return (
      <div className="search-group" key={language}>
        <span className="palette-label">{label}</span>
        {group.map((item) => {
          const flatIndex = results.indexOf(item);
          const isSelected = flatIndex === selectedIndex;
          const optId = `search-opt-${item.language}-${item.slug}`;
          return (
            <button
              type="button"
              id={optId}
              role="option"
              aria-selected={isSelected}
              key={`${item.language}-${item.slug}`}
              className={`palette-result ${isSelected ? "selected" : ""}`}
              onClick={() => openItem(item)}
              onMouseEnter={() => setSelectedIndex(flatIndex)}
            >
              <span className={`result-icon ${language}`}>{language.toUpperCase()}</span>
              <span>
                <strong>
                  <Highlight text={item.title} query={query} />
                </strong>
                <small>
                  <Highlight text={getSectionTitle(item)} query={query} />
                </small>
                <p>
                  <Highlight text={item.summary} query={query} />
                </p>
              </span>
              <span className="result-arrow">↵</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <div
        ref={dialogRef}
        className="palette"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Search documentation"
      >
        <div className="palette-input">
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded={true}
            aria-controls="search-results-listbox"
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.searchInputPlaceholder}
          />
          <kbd>ESC</kbd>
        </div>
        <div className="palette-body" id="search-results-listbox" role="listbox" aria-label="Search results">
          {!query.trim() && (
            <>
              <div className="recent-block">
                <span className="palette-label">{copy.searchRecent}</span>
                <p>
                  {suggestedTopics[0]?.title} — {jsLabel}
                </p>
              </div>
              <div className="suggested-block">
                <span className="palette-label">{copy.searchSuggested}</span>
                {suggestedTopics.map((item, index) => {
                  const isSelected = index === selectedIndex;
                  const optId = `search-opt-${item.language}-${item.slug}`;
                  return (
                    <button
                      type="button"
                      id={optId}
                      role="option"
                      aria-selected={isSelected}
                      key={`${item.language}-${item.slug}`}
                      className={`palette-result ${isSelected ? "selected" : ""}`}
                      onClick={() => openItem(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                    >
                      <span className={`result-icon ${item.language}`}>{item.language.toUpperCase()}</span>
                      <span>
                        <strong>{item.title}</strong>
                        <small>
                          {item.language === "js" ? jsLabel : tsLabel} · {getSectionTitle(item)}
                        </small>
                        <p>{item.summary}</p>
                      </span>
                      <span className="result-arrow">↵</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {query.trim() && results.length > 0 && (
            <>
              {renderGroup("js", jsLabel)}
              {renderGroup("ts", tsLabel)}
              {renderGroup("py", locale === "ar" ? "بايثون" : "Python")}
            </>
          )}
          {query.trim() && results.length === 0 && (
            <div className="empty-search">
              <Icon name="search" size={24} />
              <strong>
                {copy.searchNoResultsPrefix} “{query}”
              </strong>
              <p>{copy.searchNoResultsHint}</p>
            </div>
          )}
        </div>
        <div className="palette-footer">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> {copy.searchNavHint}
          </span>
          <span>
            <kbd>↵</kbd> {copy.searchOpenHint}
          </span>
          <span>
            <kbd>ESC</kbd> {copy.searchCloseHint}
          </span>
        </div>
      </div>
    </div>
  );
}
