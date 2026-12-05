import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import TopicView from "@/components/TopicView";
import { languageSlugToCode } from "@/data/docsData";
import { getDocsData, type Locale } from "@/lib/docsService";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; language: string; section: string; topic: string }>;
}): Promise<Metadata> {
  const { locale, language, section, topic: topicSlug } = await params;
  if (language !== "javascript" && language !== "typescript" && language !== "python") {
    return { title: "Topic not found | Syntax" };
  }
  const typedLocale = (locale === "ar" ? "ar" : "en") as Locale;
  const { isEnabled } = await draftMode();
  const { topics } = await getDocsData(typedLocale, isEnabled);
  const langCode = languageSlugToCode[language];
  const found = topics.find(
    (t) => t.language === langCode && t.sectionSlug === section && t.slug === topicSlug
  );
  if (!found) return { title: "Topic not found | Syntax" };

  const langName =
    langCode === "js" ? "JavaScript" : langCode === "py" ? "Python" : "TypeScript";
  return {
    title: `${found.title} | ${langName} | Syntax`,
    description: found.summary,
  };
}

export default async function TopicRoutePage({
  params,
}: {
  params: Promise<{ locale: string; language: string; section: string; topic: string }>;
}) {
  const { locale, language, section, topic: topicSlug } = await params;
  if (language !== "javascript" && language !== "typescript" && language !== "python") {
    notFound();
  }

  const typedLocale = (locale === "ar" ? "ar" : "en") as Locale;
  const { isEnabled: isDraftPreview } = await draftMode();
  const { sections, topics } = await getDocsData(typedLocale, isDraftPreview);

  const langCode = languageSlugToCode[language];
  const found = topics.find(
    (t) => t.language === langCode && t.sectionSlug === section && t.slug === topicSlug
  );

  if (!found) {
    notFound();
  }

  return (
    <TopicView
      locale={typedLocale}
      topic={found}
      sections={sections}
      topics={topics}
      isDraftPreview={isDraftPreview}
    />
  );
}
