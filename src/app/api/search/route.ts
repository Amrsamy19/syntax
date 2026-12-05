import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";
import type { Language } from "@/data/docsData";
import { getDocsData, type Locale } from "@/lib/docsService";
import { rankTopicsInMemory, type SearchHit } from "@/lib/searchEngine";
import { normalizeSearchText } from "@/lib/searchNormalize";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("q") || "").trim();
  const locale = (searchParams.get("locale") === "ar" ? "ar" : "en") as Locale;
  const normQuery = normalizeSearchText(rawQuery);

  if (!normQuery) {
    return NextResponse.json({ results: [] });
  }

  // Try Neon PostgreSQL tsvector + pg_trgm search first when DATABASE_URI is configured
  if (process.env.DATABASE_URI) {
    try {
      const payload = await getPayload({ config });
      const pool = (payload.db as { pool?: { query: (sql: string, params: unknown[]) => Promise<{ rows: Record<string, unknown>[] }> } }).pool;
      if (pool) {
        const vecCol = locale === "ar" ? "search_vector_ar" : "search_vector_en";
        const textCol = locale === "ar" ? "search_text_ar" : "search_text_en";
        const dict = locale === "ar" ? "simple" : "english";
        const tokens = normQuery.split(" ").filter(Boolean);
        const likePattern = `%${tokens.join("%")}%`;

        const sql = `
          SELECT
            t.slug,
            l.short_code AS language,
            s.slug AS "sectionSlug",
            COALESCE(sl.title, s.slug) AS "sectionTitle",
            COALESCE(tl.title, t.slug) AS title,
            COALESCE(tl.summary, '') AS summary,
            (
              COALESCE(ts_rank(t."${vecCol}", plainto_tsquery('${dict}', $1)), 0) * 10
              + COALESCE(similarity(t."${textCol}", $1), 0) * 4
              + CASE WHEN t."${textCol}" LIKE $3 THEN 3 ELSE 0 END
            ) AS score
          FROM "topics" t
          JOIN "languages" l ON l.id = t.language_id
          JOIN "sections" s ON s.id = t.section_id
          LEFT JOIN "topics_locales" tl ON tl._parent_id = t.id AND tl._locale = $2
          LEFT JOIN "sections_locales" sl ON sl._parent_id = s.id AND sl._locale = $2
          WHERE t._status = 'published'
            AND (
              t."${vecCol}" @@ plainto_tsquery('${dict}', $1)
              OR t."${textCol}" LIKE $3
              OR similarity(t."${textCol}", $1) > 0.12
            )
          ORDER BY score DESC, t."order" ASC
          LIMIT 12
        `;

        const { rows } = await pool.query(sql, [normQuery, locale, likePattern]);
        if (rows.length > 0) {
          const results: SearchHit[] = rows.map((r) => ({
            slug: String(r.slug),
            language: (r.language === "ts" ? "ts" : r.language === "py" ? "py" : "js") as Language,
            sectionSlug: String(r.sectionSlug),
            sectionTitle: String(r.sectionTitle),
            title: String(r.title),
            summary: String(r.summary),
            score: Number(r.score || 0),
          }));
          return NextResponse.json({ results });
        }
      }
    } catch {
      // Fall through cleanly to normalized in-memory ranking
    }
  }

  const { sections, topics } = await getDocsData(locale, false);
  const results = rankTopicsInMemory(rawQuery, locale, topics, sections);
  return NextResponse.json({ results });
}
