"use client";

import Link from "next/link";
import { useState } from "react";
import { CHEAT_SHEETS } from "@/data/cheatsheetsData";
import type { Language } from "@/data/docsData";
import { exportCodeSnap } from "@/lib/codeSnap";
import { uiCopy, type Locale } from "@/lib/i18n";
import { encodePlaygroundSnippet } from "@/lib/snippetShare";
import Icon from "./Icon";
import { LanguageBadge } from "./UI";

export default function CheatSheetsClient({
  locale,
  highlightedHtml = {},
}: {
  locale: Locale;
  highlightedHtml?: Record<string, string>;
}) {
  const copy = uiCopy[locale];
  const [filter, setFilter] = useState<"all" | Language>("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const visible = CHEAT_SHEETS.filter((card) => {
    if (filter !== "all" && card.language !== filter) return false;
    if (!normalizedQuery) return true;
    const haystack = `${card.title[locale]} ${card.description[locale]} ${card.code} ${card.language}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const copyCard = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  return (
    <main id="main-content" className="content-section page-section-top">
      <div className="mb-6">
        <div className="page-header-row">
          <div>
            <span className="kicker">{copy.cheatSheetsNav}</span>
            <h1 className="type-h1 mt-2">{copy.cheatSheetsTitle}</h1>
            <p className="page-subtitle">{copy.cheatSheetsSubtitle}</p>
          </div>
          <button
            type="button"
            className="btn-secondary btn-print no-print"
            onClick={() => window.print()}
          >
            <span>{copy.printCheatSheet}</span>
          </button>
        </div>

        <div className="toolbar-bar no-print">
          <div className="filter-pills">
            {(["all", "js", "ts", "py"] as const).map((lang) => {
              const count =
                lang === "all"
                  ? CHEAT_SHEETS.length
                  : CHEAT_SHEETS.filter((c) => c.language === lang).length;
              return (
                <button
                  key={lang}
                  type="button"
                  className={`${filter === lang ? "btn-primary" : "btn-secondary"} btn-pill`}
                  onClick={() => setFilter(lang)}
                >
                  <span>
                    {lang === "all" ? (locale === "ar" ? "الكل" : "All") : lang.toUpperCase()} ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchCheatSheets}
            aria-label={copy.searchCheatSheets}
            className="filter-search-input"
          />
        </div>
      </div>

      <div className="cheatsheet-grid">
        {visible.map((card) => {
          const playHref = `/${locale}/playground?s=${encodePlaygroundSnippet({
            lang: card.language,
            code: card.code,
          })}`;
          return (
            <article key={card.id} className="cheatsheet-card animate-fade-up">
              <div className="cheatsheet-card-header">
                <LanguageBadge language={card.language} />
                <h2 className="type-h3">{card.title[locale]}</h2>
              </div>
              <p className="cheatsheet-card-desc">{card.description[locale]}</p>

              <div className={`code-shell ${card.language}`}>
                <div className="code-toolbar">
                  <span className="filename">
                    {card.id}.{card.language}
                  </span>
                  <div className="code-actions no-print">
                    <Link href={playHref} className="copy-button no-underline">
                      <Icon name="external-link" size={14} />
                      <span>{copy.openInPlayground}</span>
                    </Link>
                    <button
                      type="button"
                      className="copy-button"
                      onClick={() =>
                        exportCodeSnap({
                          code: card.code,
                          filename: `${card.id}.${card.language}`,
                          language: card.language,
                        })
                      }
                    >
                      <Icon name="camera" size={14} />
                      <span>{copy.exportSnap}</span>
                    </button>
                    <button
                      type="button"
                      className={`copy-button ${copiedId === card.id ? "copied" : ""}`}
                      onClick={() => copyCard(card.id, card.code)}
                    >
                      <Icon name={copiedId === card.id ? "check" : "copy"} size={14} />
                      <span>{copiedId === card.id ? copy.copied : copy.copy}</span>
                    </button>
                  </div>
                </div>
                {highlightedHtml[card.id] ? (
                  <div
                    className="shiki-body cheatsheet-code-body"
                    dangerouslySetInnerHTML={{ __html: highlightedHtml[card.id] }}
                  />
                ) : (
                  <pre className="compare-pre">
                    <code>{card.code}</code>
                  </pre>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
