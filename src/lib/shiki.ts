import { codeToHtml } from "shiki";
import type { Language } from "@/data/docsData";

const SHIKI_LANG_MAP: Record<Language, string> = {
  js: "javascript",
  ts: "typescript",
  py: "python",
  react: "tsx",
  next: "tsx",
  tw: "css",
  html: "html",
  go: "go",
  rs: "rust",
  sql: "sql",
};

/**
 * Highlights code on the server using Shiki with light/dark CSS variable themes.
 */
export async function highlightCode(code: string, language: Language): Promise<string> {
  const lang = SHIKI_LANG_MAP[language] ?? "javascript";
  try {
    return await codeToHtml(code, {
      lang,
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
    });
  } catch {
    return `<pre><code>${code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`;
  }
}
