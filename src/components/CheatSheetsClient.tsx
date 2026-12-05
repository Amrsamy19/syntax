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

export default function CheatSheetsClient({ locale }: { locale: Locale }) {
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
    <main id="main-content" className="content-section" style={{ paddingTop: "var(--space-48)" }}>
      <div style={{ marginBottom: "var(--space-24)" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "var(--space-16)",
          }}
        >
          <div>
            <span className="kicker">{copy.cheatSheetsNav}</span>
            <h1 className="type-h1" style={{ marginTop: "var(--space-8)" }}>
              {copy.cheatSheetsTitle}
            </h1>
            <p
              style={{
                marginTop: "var(--space-8)",
                color: "var(--text-muted)",
                fontSize: "17px",
                maxWidth: 640,
              }}
            >
              {copy.cheatSheetsSubtitle}
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary no-print"
            style={{ minHeight: 40, fontSize: "13px" }}
            onClick={() => window.print()}
          >
            <span>{copy.printCheatSheet}</span>
          </button>
        </div>

        <div
          className="no-print"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "var(--space-12)",
            marginTop: "var(--space-24)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-8)" }}>
            {(["all", "js", "ts", "py"] as const).map((lang) => {
              const count =
                lang === "all"
                  ? CHEAT_SHEETS.length
                  : CHEAT_SHEETS.filter((c) => c.language === lang).length;
              return (
                <button
                  key={lang}
                  type="button"
                  className={filter === lang ? "btn-primary" : "btn-secondary"}
                  style={{ minHeight: 38, fontSize: "13px" }}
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
            style={{
              minHeight: 38,
              minWidth: 240,
              flex: "0 1 320px",
              padding: "6px 12px",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-strong)",
              background: "var(--surface)",
              color: "var(--text)",
              fontSize: "13px",
            }}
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
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-12)" }}>
                <LanguageBadge language={card.language} />
                <h2 className="type-h3">{card.title[locale]}</h2>
              </div>
              <p
                style={{
                  marginTop: "var(--space-8)",
                  marginBottom: "var(--space-16)",
                  fontSize: "14px",
                  color: "var(--text-muted)",
                }}
              >
                {card.description[locale]}
              </p>

              <div className={`code-shell ${card.language}`}>
                <div className="code-toolbar">
                  <span className="filename">
                    {card.id}.{card.language}
                  </span>
                  <div className="code-actions no-print">
                    <Link
                      href={playHref}
                      className="copy-button"
                      style={{ textDecoration: "none" }}
                    >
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
                <pre className="compare-pre">
                  <code>{card.code}</code>
                </pre>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
