import type { MetadataRoute } from "next";
import { languageCodeToSlug } from "@/data/docsData";
import { getDocsData, SUPPORTED_LOCALES } from "@/lib/docsService";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:8443";
  const { languages, topics } = await getDocsData("en", false);

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of SUPPORTED_LOCALES) {
    entries.push({
      url: `${baseUrl}/${locale}`,
      changeFrequency: "weekly",
      priority: 1.0,
    });

    for (const lang of languages) {
      entries.push({
        url: `${baseUrl}/${locale}/${lang.slug}`,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }

    for (const topic of topics) {
      entries.push({
        url: `${baseUrl}/${locale}/${languageCodeToSlug[topic.language]}/${topic.sectionSlug}/${topic.slug}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
