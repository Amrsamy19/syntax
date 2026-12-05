import { getPayload } from "payload";
import {
  arabicLanguages,
  arabicReferenceLabels,
  arabicSections,
  arabicSnippets,
  arabicTopics,
} from "../data/arabicTranslations";
import {
  initialLanguages,
  initialSections,
  initialSnippets,
  initialTopics,
  languageCodeToSlug,
  topicReferences,
  type Token,
} from "../data/docsData";
import config from "../payload.config";

function tokensToString(lines: Token[][]): string {
  return lines.map((line) => line.map((t) => t.text).join("")).join("\n");
}

async function seed() {
  const payload = await getPayload({ config });

  // 1. Seed sole admin account from environment variables if none exists
  const adminEmail = process.env.PAYLOAD_ADMIN_EMAIL;
  const adminPassword = process.env.PAYLOAD_ADMIN_PASSWORD;
  const existingUsers = await payload.find({ collection: "users", limit: 1 });
  if (existingUsers.totalDocs === 0) {
    if (!adminEmail || !adminPassword) {
      throw new Error(
        "PAYLOAD_ADMIN_EMAIL and PAYLOAD_ADMIN_PASSWORD must be set in .env to seed the admin user."
      );
    }
    await payload.create({
      collection: "users",
      data: {
        email: adminEmail,
        password: adminPassword,
        name: "Syntax Admin",
        role: "admin",
      },
    });
    console.log(`Created admin user: ${adminEmail}`);
  }

  // 2. Seed Languages (en + ar)
  const langIdBySlug = new Map<string, number>();
  for (const lang of initialLanguages) {
    const existing = await payload.find({
      collection: "languages",
      where: { slug: { equals: lang.slug } },
      limit: 1,
    });
    let langId = existing.docs[0]?.id;
    if (!langId) {
      const created = await payload.create({
        collection: "languages",
        locale: "en",
        data: {
          name: lang.name,
          slug: lang.slug,
          shortCode: lang.shortCode as "js",
          tagline: lang.tagline,
          description: lang.description,
          status: lang.status,
        },
      });
      langId = created.id;
    } else {
      await payload.update({
        collection: "languages",
        id: langId,
        locale: "en",
        data: {
          tagline: lang.tagline,
          description: lang.description,
          status: lang.status,
        },
      });
    }
    langIdBySlug.set(lang.slug, langId);

    const arLang = arabicLanguages[lang.slug];
    if (arLang) {
      await payload.update({
        collection: "languages",
        id: langId,
        locale: "ar",
        data: {
          name: arLang.name,
          tagline: arLang.tagline,
          description: arLang.description,
        },
      });
    }
  }

  // 3. Seed Sections (en + ar)
  const sectionIdByKey = new Map<string, number>();
  for (const sec of initialSections) {
    const langSlug = languageCodeToSlug[sec.language];
    const langId = langIdBySlug.get(langSlug);
    if (!langId) continue;

    const existing = await payload.find({
      collection: "sections",
      where: {
        and: [{ slug: { equals: sec.slug } }, { language: { equals: langId } }],
      },
      limit: 1,
    });
    let secId = existing.docs[0]?.id;
    if (!secId) {
      const created = await payload.create({
        collection: "sections",
        locale: "en",
        data: {
          title: sec.title,
          slug: sec.slug,
          language: langId,
          order: sec.order,
        },
      });
      secId = created.id;
    }
    sectionIdByKey.set(`${sec.language}:${sec.slug}`, secId);

    const arTitle = arabicSections[sec.slug];
    if (arTitle) {
      await payload.update({
        collection: "sections",
        id: secId,
        locale: "ar",
        data: { title: arTitle },
      });
    }
  }

  // 4. Seed Snippets (en + ar)
  for (const snip of initialSnippets) {
    const existing = await payload.find({
      collection: "snippets",
      where: { title: { equals: snip.title } },
      locale: "en",
      limit: 1,
    });
    let snipId = existing.docs[0]?.id;
    if (!snipId) {
      const created = await payload.create({
        collection: "snippets",
        locale: "en",
        data: {
          title: snip.title,
          language: snip.language as "js",
          code: snip.code,
          expectedOutput: snip.expectedOutput,
        },
      });
      snipId = created.id;
    }
    const arSnipTitle = arabicSnippets[snip.title];
    if (arSnipTitle) {
      await payload.update({
        collection: "snippets",
        id: snipId,
        locale: "ar",
        data: { title: arSnipTitle },
      });
    }
  }

  // 5. Seed Topics (en + ar, including references)
  const topicIdByKey = new Map<string, number>();
  for (const topic of initialTopics) {
    const langSlug = languageCodeToSlug[topic.language];
    const langId = langIdBySlug.get(langSlug);
    const secId = sectionIdByKey.get(`${topic.language}:${topic.sectionSlug}`);
    if (!langId || !secId) continue;

    const existing = await payload.find({
      collection: "topics",
      where: {
        and: [{ slug: { equals: topic.slug } }, { language: { equals: langId } }],
      },
      locale: "en",
      limit: 1,
    });

    const refs = topicReferences[`${topic.language}:${topic.slug}`] ?? topic.references ?? [];
    const payloadBlocks = topic.blocks
      .filter(
        (b): b is Extract<
          typeof b,
          { type: "richText" | "code" | "callout" | "challenge" | "diagram" }
        > =>
          b.type === "richText" ||
          b.type === "code" ||
          b.type === "callout" ||
          b.type === "challenge" ||
          b.type === "diagram"
      )
      .map((block) => {
        if (block.type === "richText") {
          return {
            blockType: "richText" as const,
            section: block.section,
            body: block.paragraphs.join("\n\n"),
          };
        }
        if (block.type === "code") {
          return {
            blockType: "code" as const,
            section: block.section,
            filename: block.filename,
            jsCode: block.jsPlain ?? tokensToString(block.jsCode),
            tsCode: block.tsPlain ?? tokensToString(block.tsCode),
            highlightedLines: block.highlightedLines.join(","),
          };
        }
        if (block.type === "challenge") {
          return {
            blockType: "challenge" as const,
            section: block.section,
            title: block.title,
            prompt: block.prompt,
            language: block.language as "js",
            starterCode: block.starterCode,
            solutionCode: block.solutionCode,
            testCases: block.testCases.map((tc) => ({
              label: tc.label,
              assertion: tc.assertion,
            })),
          };
        }
        if (block.type === "diagram") {
          return {
            blockType: "diagram" as const,
            section: block.section,
            kind: block.kind,
            title: block.title,
          };
        }
        return {
          blockType: "callout" as const,
          section: block.section,
          variant: block.variant,
          title: block.title,
          body: block.body,
        };
      });

    let doc = existing.docs[0];
    if (!doc) {
      doc = await payload.create({
        collection: "topics",
        locale: "en",
        data: {
          title: topic.title,
          slug: topic.slug,
          language: langId,
          section: secId,
          summary: topic.summary,
          difficulty: topic.difficulty,
          readTime: topic.readTime,
          order: topic.order,
          _status: topic.status === "published" ? "published" : "draft",
          references: refs.map((r) => ({ label: r.label, url: r.url })),
          blocks: payloadBlocks,
        },
      });
    } else {
      const hasInteractiveAdditions = topic.blocks.some(
        (b) => b.type === "challenge" || b.type === "diagram"
      );
      doc = await payload.update({
        collection: "topics",
        id: doc.id,
        locale: "en",
        data: {
          _status: topic.status === "published" ? "published" : "draft",
          references: refs.map((r) => ({ label: r.label, url: r.url })),
          ...(hasInteractiveAdditions ? { blocks: payloadBlocks } : {}),
        },
      });
    }

    topicIdByKey.set(`${topic.language}:${topic.slug}`, doc.id);

    const arTopic = arabicTopics[`${topic.language}:${topic.slug}`];
    const arRefLabels = arabicReferenceLabels[`${topic.language}:${topic.slug}`] ?? [];
    if (arTopic && doc) {
      const arBlocks = Array.isArray(doc.blocks)
        ? doc.blocks.map((block) => {
            if (block.blockType === "richText") {
              const translated = arTopic.richTextBySection?.[block.section];
              return translated ? { ...block, body: translated } : block;
            }
            if (block.blockType === "callout") {
              const translated = arTopic.calloutsBySection?.[block.section];
              return translated
                ? { ...block, title: translated.title, body: translated.body }
                : block;
            }
            if (block.blockType === "challenge") {
              return {
                ...block,
                testCases: Array.isArray(block.testCases)
                  ? block.testCases.map(({ id: _tid, ...tc }) => tc)
                  : [],
              };
            }
            return block;
          })
        : [];

      const arRefs = Array.isArray(doc.references)
        ? doc.references.map((r, i) => ({
            ...r,
            label: arRefLabels[i] ?? r.label,
          }))
        : [];

      const minutes = parseInt(topic.readTime, 10) || 5;
      await payload.update({
        collection: "topics",
        id: doc.id,
        locale: "ar",
        data: {
          title: arTopic.title,
          summary: arTopic.summary,
          readTime: `${minutes} دقائق قراءة`,
          _status: topic.status === "published" ? "published" : "draft",
          references: arRefs,
          blocks: arBlocks,
        },
      });
    }
  }

  // 6. Link relatedTopics relationships
  for (const topic of initialTopics) {
    const id = topicIdByKey.get(`${topic.language}:${topic.slug}`);
    if (!id) continue;
    const relatedIds = topic.relatedTopicSlugs
      .map((slug) => topicIdByKey.get(`${topic.language}:${slug}`))
      .filter((rid): rid is number => Boolean(rid));
    if (relatedIds.length > 0) {
      await payload.db.pool.query(
        `DELETE FROM "topics_rels" WHERE "parent_id" = $1 AND "path" = 'relatedTopics'`,
        [id]
      );
      for (let i = 0; i < relatedIds.length; i++) {
        await payload.db.pool.query(
          `INSERT INTO "topics_rels" ("order", "parent_id", "path", "topics_id") VALUES ($1, $2, 'relatedTopics', $3)`,
          [i + 1, id, relatedIds[i]]
        );
      }
    }
  }

  console.log("Seeded JS, TS & Python docs, references, relatedTopics, and Arabic translations.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
