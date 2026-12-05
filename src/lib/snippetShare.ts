import type { Language } from "@/data/docsData";

export type SharePayload = {
  lang: Language;
  code: string;
};

export const MAX_SHARE_TOKEN_LENGTH = 8192;
export const MAX_SHARE_CODE_LENGTH = 12000;

/**
 * Encodes a playground language and code snippet into a URL-safe base64 string.
 */
export function encodePlaygroundSnippet(payload: SharePayload): string {
  const safeCode = payload.code.slice(0, MAX_SHARE_CODE_LENGTH);
  const json = JSON.stringify({ lang: payload.lang, code: safeCode });
  if (typeof window === "undefined" && typeof Buffer !== "undefined") {
    return Buffer.from(json, "utf8").toString("base64url");
  }
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Decodes a URL-safe base64 string back into a validated playground payload.
 * Never returns HTML or unvalidated fields.
 */
export function decodePlaygroundSnippet(token: string): SharePayload | null {
  try {
    if (!token || typeof token !== "string" || token.length > MAX_SHARE_TOKEN_LENGTH) {
      return null;
    }
    let json = "";
    if (typeof window === "undefined" && typeof Buffer !== "undefined") {
      json = Buffer.from(token, "base64url").toString("utf8");
    } else {
      const padded =
        token.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((token.length + 3) % 4);
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      json = new TextDecoder().decode(bytes);
    }
    const parsed = JSON.parse(json) as Partial<SharePayload>;
    if (
      parsed &&
      typeof parsed === "object" &&
      (parsed.lang === "js" || parsed.lang === "ts" || parsed.lang === "py") &&
      typeof parsed.code === "string" &&
      parsed.code.length <= MAX_SHARE_CODE_LENGTH
    ) {
      return { lang: parsed.lang, code: parsed.code };
    }
    return null;
  } catch {
    return null;
  }
}
