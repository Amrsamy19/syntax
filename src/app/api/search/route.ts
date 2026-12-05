import { NextResponse } from "next/server";
import { getDocsData, type Locale } from "@/lib/docsService";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const locale = (searchParams.get("locale") === "ar" ? "ar" : "en") as Locale;

  if (!q) {
    return NextResponse.json({ results: [] });
  }

  const { sections, topics } = await getDocsData(locale, false);

  const results = topics
    .filter((t) => t.status === "published")
    .filter((t) => {
      const secTitle =
        sections.find((s) => s.language === t.language && s.slug === t.sectionSlug)?.title ??
        t.sectionSlug;
      return `${t.title} ${t.summary} ${secTitle} ${t.language}`.toLowerCase().includes(q);
    })
    .slice(0, 12);

  return NextResponse.json({ results });
}
