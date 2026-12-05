/**
 * Normalizes Arabic text for search indexing and querying:
 * - Strips tashkeel/diacritics and tatweel
 * - Unifies alef forms (أ إ آ ٱ -> ا)
 * - Unifies alef maqsura (ى -> ي) and taa marbuta (ة -> ه)
 */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
}

export function normalizeSearchText(input: string): string {
  return normalizeArabic(input)
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export type HighlightSegment = {
  text: string;
  highlight: boolean;
};

/**
 * Splits `text` into plain and highlighted segments matching normalized query tokens
 * without injecting raw HTML.
 */
export function buildHighlightedSegments(text: string, query: string): HighlightSegment[] {
  const normQuery = normalizeSearchText(query);
  if (!normQuery || !text) return [{ text, highlight: false }];

  const tokens = Array.from(
    new Set(normQuery.split(" ").filter((t) => t.length >= 1))
  );
  if (tokens.length === 0) return [{ text, highlight: false }];

  // Build char-index map from normalized text back to original text indices
  const normChars: string[] = [];
  const origIndices: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    // Skip tashkeel and tatweel in normalized stream while tracking original positions
    if (/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/.test(ch)) {
      continue;
    }
    normChars.push(normalizeArabic(ch).toLowerCase());
    origIndices.push(i);
  }
  const normText = normChars.join("");

  const ranges: [number, number][] = [];
  for (const token of tokens) {
    let idx = 0;
    while ((idx = normText.indexOf(token, idx)) !== -1) {
      const startOrig = origIndices[idx] ?? 0;
      const endNormIdx = idx + token.length - 1;
      let endOrig = (origIndices[endNormIdx] ?? startOrig) + 1;
      // Include trailing combining diacritics attached to the last matched char
      while (
        endOrig < text.length &&
        /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/.test(text[endOrig])
      ) {
        endOrig++;
      }
      ranges.push([startOrig, endOrig]);
      idx += token.length;
    }
  }

  if (ranges.length === 0) return [{ text, highlight: false }];

  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = ranges[i];
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlight: false });
    }
    segments.push({ text: text.slice(start, end), highlight: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlight: false });
  }
  return segments;
}
