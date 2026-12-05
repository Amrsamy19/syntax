import { codeToHtml } from "shiki";
import type { Language } from "@/data/docsData";

/**
 * Highlights code on the server using Shiki with light/dark CSS variable themes.
 */
export async function highlightCode(code: string, language: Language): Promise<string> {
  const lang =
    language === "ts" ? "typescript" : language === "py" ? "python" : "javascript";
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
