import { getPayload } from "payload";
import {
  arabicLanguages,
  arabicReferenceLabels,
  arabicSections,
  arabicTopics,
} from "@/data/arabicTranslations";
import {
  initialLanguages,
  initialSections,
  initialTopics,
  languageCodeToSlug,
  topicReferences,
  type Language,
  type LanguageRecord,
  type SectionRecord,
  type TemplateSectionKey,
  type Token,
  type Topic,
  type TopicBlock,
} from "@/data/docsData";
import config from "@payload-config";
import { SUPPORTED_LOCALES, uiCopy, type Locale } from "./i18n";
import { highlightCode } from "./shiki";

export { SUPPORTED_LOCALES, uiCopy, type Locale };

function tokensToString(lines: Token[][]): string {
  return lines.map((line) => line.map((t) => t.text).join("")).join("\n");
}

export type HydratedDocsData = {
  languages: LanguageRecord[];
  sections: SectionRecord[];
  topics: Topic[];
  source: "payload" | "seed";
};

function getSeedFallback(locale: Locale, includeDrafts: boolean): HydratedDocsData {
  const baseTopics = (
    includeDrafts ? initialTopics : initialTopics.filter((t) => t.status === "published")
  ).map((t) => ({
    ...t,
    references: topicReferences[`${t.language}:${t.slug}`] ?? [],
  }));

  if (locale !== "ar") {
    return {
      languages: initialLanguages,
      sections: initialSections,
      topics: baseTopics,
      source: "seed",
    };
  }

  return {
    languages: initialLanguages.map((lang) => {
      const ar = arabicLanguages[lang.slug];
      return ar
        ? { ...lang, name: ar.name, tagline: ar.tagline, description: ar.description }
        : lang;
    }),
    sections: initialSections.map((sec) => ({
      ...sec,
      title: arabicSections[sec.slug] ?? sec.title,
    })),
    topics: baseTopics.map((topic) => {
      const key = `${topic.language}:${topic.slug}`;
      const arTopic = arabicTopics[key];
      const arRefs = arabicReferenceLabels[key];
      if (!arTopic) return topic;
      return {
        ...topic,
        title: arTopic.title,
        summary: arTopic.summary,
        readTime: `${parseInt(topic.readTime, 10) || 5} دقائق قراءة`,
        references: topic.references?.map((r, i) => ({
          ...r,
          label: arRefs?.[i] ?? r.label,
        })),
        blocks: topic.blocks.map((b) => {
          if (b.type === "richText" && arTopic.richTextBySection?.[b.section]) {
            const arText = arTopic.richTextBySection[b.section];
            return arText ? { ...b, paragraphs: arText.split(/\n\s*\n/).filter(Boolean) } : b;
          }
          if (b.type === "callout" && arTopic.calloutsBySection?.[b.section]) {
            const arCallout = arTopic.calloutsBySection[b.section];
            return arCallout ? { ...b, title: arCallout.title, body: arCallout.body } : b;
          }
          return b;
        }),
      };
    }),
    source: "seed",
  };
}

/**
 * Fetches Languages, Sections, and Topics from Payload Local API for the given
 * locale. Falls back to bundled seed data if the database is not yet connected.
 */
export async function getDocsData(
  locale: Locale = "en",
  includeDrafts = false
): Promise<HydratedDocsData> {
  const dbUrl = process.env.DATABASE_URI || process.env.DATABASE_URL;
  if (!dbUrl || dbUrl.includes("127.0.0.1:5432/syntax")) {
    return getSeedFallback(locale, includeDrafts);
  }

  try {
    const payload = await getPayload({ config });
    const [langsRes, secsRes, topicsRes] = await Promise.all([
      payload.find({ collection: "languages", locale, limit: 50 }),
      payload.find({ collection: "sections", locale, limit: 100, sort: "order" }),
      payload.find({
        collection: "topics",
        locale,
        draft: includeDrafts,
        where: includeDrafts ? undefined : { _status: { equals: "published" } },
        limit: 200,
        sort: "order",
        depth: 2,
      }),
    ]);

    if (langsRes.docs.length === 0) {
      return getSeedFallback(locale, includeDrafts);
    }

const VALID_LANG_CODES = new Set<Language>([
  "js",
  "ts",
  "py",
  "react",
  "next",
  "tw",
  "html",
  "go",
  "rs",
  "sql",
]);

function normalizeLangCode(code: unknown): Language {
  return typeof code === "string" && VALID_LANG_CODES.has(code as Language)
    ? (code as Language)
    : "js";
}

function accentTokenFor(code: Language): string {
  if (code === "ts" || code === "react" || code === "tw" || code === "go") return "--ts";
  if (code === "py" || code === "sql") return "--py";
  return "--js";
}

    const languages: LanguageRecord[] = langsRes.docs.map((doc) => {
      const code = normalizeLangCode(doc.shortCode);
      return {
        slug: doc.slug as LanguageRecord["slug"],
        shortCode: code,
        name: doc.name,
        accentToken: accentTokenFor(code),
        tagline: doc.tagline || "",
        description: doc.description || "",
        status: doc.status as LanguageRecord["status"],
      };
    });

    const sections: SectionRecord[] = secsRes.docs.map((doc) => {
      const langObj = typeof doc.language === "object" ? doc.language : null;
      const langCode = normalizeLangCode(langObj?.shortCode);
      return {
        slug: doc.slug,
        title: doc.title,
        language: langCode,
        order: doc.order,
      };
    });

    const topics: Topic[] = await Promise.all(
      topicsRes.docs.map(async (doc) => {
        const langObj = typeof doc.language === "object" ? doc.language : null;
        const secObj = typeof doc.section === "object" ? doc.section : null;
        const langCode = normalizeLangCode(langObj?.shortCode);
        const related = Array.isArray(doc.relatedTopics)
          ? doc.relatedTopics
              .map((r) => (typeof r === "object" && r ? r.slug : null))
              .filter((s): s is string => Boolean(s))
          : [];

        const seedFallback = initialTopics.find(
          (t) => t.language === langCode && t.slug === doc.slug
        );

        let mappedBlocks: TopicBlock[] = [];
        if (Array.isArray(doc.blocks) && doc.blocks.length > 0) {
          mappedBlocks = (
            await Promise.all(
              doc.blocks.map(async (raw, idx): Promise<TopicBlock | null> => {
                const blockId = raw.id || `${doc.slug}-b-${idx}`;
                const section = (raw.section || "what-it-is") as TemplateSectionKey;

                if (raw.blockType === "richText") {
                  return {
                    id: blockId,
                    type: "richText",
                    section,
                    paragraphs: (raw.body || "")
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  };
                }

                if (raw.blockType === "code") {
                  const jsPlain = raw.jsCode || "";
                  const tsPlain = raw.tsCode || "";
                  const [jsHtml, tsHtml] = await Promise.all([
                    highlightCode(jsPlain, "js"),
                    highlightCode(tsPlain, "ts"),
                  ]);
                  const highlightedLines = (raw.highlightedLines || "")
                    .split(",")
                    .map((n) => parseInt(n.trim(), 10))
                    .filter((n) => !Number.isNaN(n) && n > 0);

                  return {
                    id: blockId,
                    type: "code",
                    section,
                    filename: raw.filename || "example",
                    jsCode: [],
                    tsCode: [],
                    jsPlain,
                    tsPlain,
                    jsHtml,
                    tsHtml,
                    highlightedLines,
                    expectedOutput: raw.expectedOutput || undefined,
                  };
                }

                if (raw.blockType === "callout") {
                  return {
                    id: blockId,
                    type: "callout",
                    section,
                    variant: (raw.variant || "tip") as "tip" | "note" | "gotcha",
                    title: raw.title || "Note",
                    body: raw.body || "",
                  };
                }

                if (raw.blockType === "snippetRef" && typeof raw.snippet === "object" && raw.snippet) {
                  const snip = raw.snippet;
                  const snipLang = normalizeLangCode(snip.language);
                  const html = await highlightCode(snip.code || "", snipLang);
                  return {
                    id: blockId,
                    type: "snippetRef",
                    section,
                    title: snip.title,
                    language: snipLang,
                    code: snip.code,
                    html,
                    expectedOutput: snip.expectedOutput || undefined,
                  };
                }

                if (raw.blockType === "checkpoint") {
                  return {
                    id: blockId,
                    type: "checkpoint",
                    section,
                    question: raw.question,
                    options: Array.isArray(raw.options) ? raw.options.map((o) => o.label) : [],
                    correctIndex: raw.correctIndex ?? 0,
                    explanation: raw.explanation || "",
                  };
                }

                if (raw.blockType === "challenge") {
                  return {
                    id: blockId,
                    type: "challenge",
                    section,
                    title: raw.title || "",
                    prompt: raw.prompt || "",
                    language: (raw.language as Language) || langCode,
                    starterCode: raw.starterCode || "",
                    solutionCode: raw.solutionCode || "",
                    testCases: Array.isArray(raw.testCases)
                      ? raw.testCases.map((tc: { label: string; assertion: string }) => ({
                          label: tc.label,
                          assertion: tc.assertion,
                        }))
                      : [],
                  };
                }

                if (raw.blockType === "diagram") {
                  return {
                    id: blockId,
                    type: "diagram",
                    section,
                    kind: raw.kind,
                    title: raw.title || undefined,
                  };
                }

                return null;
              })
            )
          ).filter((b): b is TopicBlock => b !== null);
        } else if (seedFallback?.blocks) {
          mappedBlocks = seedFallback.blocks;
        }

        return {
          slug: doc.slug,
          language: langCode,
          sectionSlug: secObj?.slug || "the-basics",
          title: doc.title,
          summary: doc.summary,
          difficulty: doc.difficulty as Topic["difficulty"],
          readTime: doc.readTime || "5 min read",
          lastUpdated: new Date(doc.updatedAt).toLocaleDateString(
            locale === "ar" ? "ar-EG" : "en-US",
            {
              month: "long",
              day: "numeric",
              year: "numeric",
            }
          ),
          status: doc._status === "draft" ? "draft" : "published",
          order: doc.order,
          relatedTopicSlugs: related.length > 0 ? related : seedFallback?.relatedTopicSlugs ?? [],
          references:
            Array.isArray(doc.references) && doc.references.length > 0
              ? doc.references.map((r) => ({ label: r.label, url: r.url }))
              : topicReferences[`${langCode}:${doc.slug}`] ?? [],
          blocks: mappedBlocks,
        };
      })
    );

    return { languages, sections, topics, source: "payload" };
  } catch {
    return getSeedFallback(locale, includeDrafts);
  }
}

export function topicUrl(locale: Locale, topic: Pick<Topic, "language" | "sectionSlug" | "slug">) {
  return `/${locale}/${languageCodeToSlug[topic.language]}/${topic.sectionSlug}/${topic.slug}`;
}

export function getCodeString(lines: Token[][]): string {
  return tokensToString(lines);
}
