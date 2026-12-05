"use client";

import { useState } from "react";
import { CHEAT_SHEETS } from "@/data/cheatsheetsData";
import type { Language } from "@/data/docsData";
import { uiCopy, type Locale } from "@/lib/i18n";
import { exportCodeSnap } from "@/lib/codeSnap";
import Icon from "./Icon";
import { LanguageBadge } from "./UI";

export default function CheatSheetsClient({ locale }: { locale: Locale }) {
  const copy = uiCopy[locale];
  const [filter, setFilter] = useState<"all" | Language>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visible =
    filter === "all" ? CHEAT_SHEETS : CHEAT_SHEETS.filter((c) => c.language === filter);

  const copyCard = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

  return (
    <main id="main-content" className="content-section" style={{ paddingTop: "var(--space-48)" }}>
      <div style={{ marginBottom: "var(--space-24)" }}>
        <span className="kicker">{copy.cheatSheetsNav}</span>
        <h1 className="type-h1" style={{ marginTop: "var(--space-8)" }}>
          {copy.cheatSheetsTitle}
        </h1>
        <p style={{ marginTop: "var(--space-8)", color: "var(--text-muted)", fontSize: "17px", maxWidth: 640 }}>
          {copy.cheatSheetsSubtitle}
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-8)", marginTop: "var(--space-16)" }}>
          {(["all", "js", "ts", "py"] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              className={filter === lang ? "btn-primary" : "btn-secondary"}
              style={{ minHeight: 38, fontSize: "13px" }}
              onClick={() => setFilter(lang)}
            >
              {lang === "all" ? (locale === "ar" ? "الكل" : "All") : lang.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="cheatsheet-grid">
        {visible.map((card) => (
          <article key={card.id} className="cheatsheet-card animate-fade-up">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-8)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-8)" }}>
                <LanguageBadge language={card.language} />
                <h2 className="type-h3">{card.title[locale]}</h2>
              </div>
              <div style={{ display: "flex", gap: "var(--space-8)", alignItems: "center" }}>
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
                  <Icon name={copiedId === card.id ? "check" : "copy"} size={16} />
                  <span>{copiedId === card.id ? copy.copied : copy.copy}</span>
                </button>
              </div>
            </div>
            <p style={{ marginTop: "var(--space-8)", marginBottom: "var(--space-12)", fontSize: "14px", color: "var(--text-muted)" }}>
              {card.description[locale]}
            </p>
            <pre className="compare-pre" style={{ borderRadius: "var(--radius-md)", border: "1px solid var(--code-border)" }}>
              <code>{card.code}</code>
            </pre>
          </article>
        ))}
      </div>
    </main>
  );
}
