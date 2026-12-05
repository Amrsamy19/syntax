import { revalidatePath } from "next/cache";
import type { Block, CollectionConfig, Field } from "payload";
import { normalizeSearchText } from "../lib/searchNormalize";

const sectionSelectField: Field = {
  name: "section",
  type: "select",
  required: true,
  defaultValue: "what-it-is",
  options: [
    { label: "What it is", value: "what-it-is" },
    { label: "Syntax", value: "syntax" },
    { label: "Example", value: "example" },
    { label: "Common mistakes", value: "common-mistakes" },
    { label: "See also", value: "see-also" },
  ],
};

const RichTextBlock: Block = {
  slug: "richText",
  fields: [
    sectionSelectField,
    {
      name: "body",
      type: "textarea",
      required: true,
      localized: true,
      admin: {
        description: "Plain-language paragraphs separated by blank lines.",
      },
    },
  ],
};

const CodeBlock: Block = {
  slug: "code",
  fields: [
    sectionSelectField,
    {
      name: "filename",
      type: "text",
      required: true,
      defaultValue: "example",
    },
    {
      name: "jsCode",
      type: "textarea",
      required: true,
    },
    {
      name: "tsCode",
      type: "textarea",
      required: true,
    },
    {
      name: "highlightedLines",
      type: "text",
      admin: {
        description: "Comma-separated 1-based line numbers (e.g. 2,4).",
      },
    },
    {
      name: "expectedOutput",
      type: "text",
      localized: true,
      admin: {
        description: "Optional output revealed when learners click 'Show output'.",
      },
    },
  ],
};

const CalloutBlock: Block = {
  slug: "callout",
  fields: [
    sectionSelectField,
    {
      name: "variant",
      type: "select",
      required: true,
      defaultValue: "tip",
      options: [
        { label: "Tip", value: "tip" },
        { label: "Note", value: "note" },
        { label: "Gotcha", value: "gotcha" },
      ],
    },
    {
      name: "title",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "body",
      type: "textarea",
      required: true,
      localized: true,
    },
  ],
};

const SnippetRefBlock: Block = {
  slug: "snippetRef",
  fields: [
    sectionSelectField,
    {
      name: "snippet",
      type: "relationship",
      relationTo: "snippets",
      required: true,
    },
  ],
};

const CheckpointBlock: Block = {
  slug: "checkpoint",
  fields: [
    sectionSelectField,
    {
      name: "question",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "options",
      type: "array",
      required: true,
      minRows: 2,
      maxRows: 4,
      fields: [
        {
          name: "label",
          type: "text",
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: "correctIndex",
      type: "number",
      required: true,
      defaultValue: 0,
      min: 0,
    },
    {
      name: "explanation",
      type: "textarea",
      required: true,
      localized: true,
    },
  ],
};

const ChallengeBlock: Block = {
  slug: "challenge",
  fields: [
    sectionSelectField,
    { name: "title", type: "text", required: true },
    { name: "prompt", type: "textarea", required: true },
    {
      name: "language",
      type: "select",
      required: true,
      defaultValue: "js",
      options: [
        { label: "JavaScript", value: "js" },
        { label: "TypeScript", value: "ts" },
        { label: "Python", value: "py" },
      ],
    },
    { name: "starterCode", type: "code", required: true },
    { name: "solutionCode", type: "code", required: true },
    {
      name: "testCases",
      type: "array",
      fields: [
        { name: "label", type: "text", required: true },
        { name: "assertion", type: "text", required: true },
      ],
    },
  ],
};

const DiagramBlock: Block = {
  slug: "diagram",
  fields: [
    sectionSelectField,
    {
      name: "kind",
      type: "select",
      required: true,
      options: [
        { label: "Event Loop", value: "event-loop" },
        { label: "Closures & Scope", value: "closures" },
        { label: "Type Narrowing", value: "type-narrowing" },
      ],
    },
    { name: "title", type: "text" },
  ],
};

export const Topics: CollectionConfig = {
  slug: "topics",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "language", "section", "difficulty", "_status", "updatedAt"],
    livePreview: {
      url: ({ data }) => `/api/preview?slug=${data?.slug ?? ""}`,
    },
  },
  versions: {
    drafts: true,
  },
  access: {
    read: ({ req }) => {
      if (req.user) return true;
      return { _status: { equals: "published" } };
    },
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        try {
          revalidatePath("/", "layout");
          if (doc?.slug) {
            revalidatePath(`/en/javascript`);
            revalidatePath(`/en/typescript`);
            revalidatePath(`/en/python`);
          }
        } catch {
          // Ignore outside Next.js request lifecycle (e.g. CLI seed script).
        }

        const pool = (req?.payload?.db as { pool?: { query: (sql: string, params: unknown[]) => Promise<unknown> } })?.pool;
        if (pool && doc?.id) {
          const loc = req?.locale === "ar" ? "ar" : "en";
          const blockText = Array.isArray(doc.blocks)
            ? doc.blocks
                .map((b: { body?: string; title?: string; prompt?: string }) =>
                  [b.title, b.body, b.prompt].filter(Boolean).join(" ")
                )
                .join(" ")
            : "";
          const norm = normalizeSearchText([doc.title, doc.summary, blockText].filter(Boolean).join(" "));
          const textCol = loc === "ar" ? "search_text_ar" : "search_text_en";
          const vecCol = loc === "ar" ? "search_vector_ar" : "search_vector_en";
          const dict = loc === "ar" ? "simple" : "english";
          // Run after Payload's outer transaction commits to avoid row-lock deadlocks.
          setTimeout(() => {
            void pool
              .query(
                `UPDATE "topics" SET "${textCol}" = $1, "${vecCol}" = to_tsvector('${dict}', $1) WHERE "id" = $2`,
                [norm, doc.id]
              )
              .catch(() => {});
          }, 50);
        }
      },
    ],
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      localized: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      index: true,
    },
    {
      name: "language",
      type: "relationship",
      relationTo: "languages",
      required: true,
    },
    {
      name: "section",
      type: "relationship",
      relationTo: "sections",
      required: true,
    },
    {
      name: "summary",
      type: "textarea",
      required: true,
      localized: true,
      maxLength: 160,
    },
    {
      name: "difficulty",
      type: "select",
      required: true,
      defaultValue: "Beginner",
      options: [
        { label: "Beginner", value: "Beginner" },
        { label: "Intermediate", value: "Intermediate" },
        { label: "Advanced", value: "Advanced" },
      ],
    },
    {
      name: "readTime",
      type: "text",
      localized: true,
      defaultValue: "5 min read",
    },
    {
      name: "order",
      type: "number",
      required: true,
      defaultValue: 1,
    },
    {
      name: "relatedTopics",
      type: "relationship",
      relationTo: "topics",
      hasMany: true,
    },
    {
      name: "references",
      type: "array",
      fields: [
        {
          name: "label",
          type: "text",
          required: true,
          localized: true,
        },
        {
          name: "url",
          type: "text",
          required: true,
        },
      ],
    },
    {
      name: "blocks",
      type: "blocks",
      blocks: [
        RichTextBlock,
        CodeBlock,
        CalloutBlock,
        SnippetRefBlock,
        CheckpointBlock,
        ChallengeBlock,
        DiagramBlock,
      ],
    },
  ],
};
