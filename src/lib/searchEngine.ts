import { arabicSections, arabicTopics } from "@/data/arabicTranslations";
import { initialSections, initialTopics, type Language, type Topic } from "@/data/docsData";
import type { Locale } from "./i18n";
import { normalizeSearchText } from "./searchNormalize";

export type SearchHit = {
  slug: string;
  language: Language;
  sectionSlug: string;
  sectionTitle: string;
  title: string;
  summary: string;
  score: number;
};

/**
 * Computes a normalized bilingual relevance score for a topic against a query.
 * Supports Arabic diacritic-stripped / alef-unified / taa-marbuta-unified queries
 * as well as mixed Arabic + English terms (e.g. "دالة function").
 */
export function rankTopicsInMemory(
  query: string,
  locale: Locale,
  topics: Topic[] = initialTopics,
  sections = initialSections
): SearchHit[] {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return [];
  const tokens = normQuery.split(" ").filter(Boolean);

  const hits: SearchHit[] = [];

  for (const topic of topics) {
    if (topic.status !== "published") continue;
    const key = `${topic.language}:${topic.slug}`;
    const ar = arabicTopics[key];
    const displayTitle = locale === "ar" && ar ? ar.title : topic.title;
    const displaySummary = locale === "ar" && ar ? ar.summary : topic.summary;
    const secTitleEn =
      sections.find((s) => s.language === topic.language && s.slug === topic.sectionSlug)?.title ??
      topic.sectionSlug;
    const secTitle = locale === "ar" ? arabicSections[topic.sectionSlug] ?? secTitleEn : secTitleEn;

    const arBodyText = ar
      ? Object.values(ar.richTextBySection ?? {}).join(" ")
      : "";
    const enBodyText = topic.blocks
      .map((b) => ("paragraphs" in b ? b.paragraphs.join(" ") : "body" in b ? b.body : ""))
      .join(" ");

    const titleNorm = normalizeSearchText(`${displayTitle} ${topic.title}`);
    const summaryNorm = normalizeSearchText(`${displaySummary} ${topic.summary}`);
    const bodyNorm = normalizeSearchText(
      `${arBodyText} ${enBodyText} ${topic.slug} ${secTitle} ${topic.language}`
    );
    const fullNorm = `${titleNorm} ${summaryNorm} ${bodyNorm}`;

    let score = 0;
    let matchedTokens = 0;
    for (const tok of tokens) {
      if (titleNorm.includes(tok)) {
        score += 10;
        matchedTokens++;
      } else if (summaryNorm.includes(tok)) {
        score += 5;
        matchedTokens++;
      } else if (fullNorm.includes(tok)) {
        score += 2;
        matchedTokens++;
      }
    }

    if (matchedTokens === 0) continue;
    if (matchedTokens === tokens.length) score += 8;
    if (titleNorm.startsWith(normQuery)) score += 6;

    hits.push({
      slug: topic.slug,
      language: topic.language,
      sectionSlug: topic.sectionSlug,
      sectionTitle: secTitle,
      title: displayTitle,
      summary: displaySummary,
      score,
    });
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 12);
}
