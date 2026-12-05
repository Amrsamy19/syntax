import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import { LanguageProgress } from "@/components/InteractiveTopicWidgets";
import TechIcon from "@/components/TechIcon";
import { DifficultyBadge } from "@/components/UI";
import { languageCodeToSlug, languageSlugToCode } from "@/data/docsData";
import { getDocsData } from "@/lib/docsService";
import { uiCopy, type Locale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; language: string }>;
}): Promise<Metadata> {
  const { locale, language } = await params;
  const typedLocale = (locale === "ar" ? "ar" : "en") as Locale;
  const { languages } = await getDocsData(typedLocale, false);
  const langRecord = languages.find((l) => l.slug === language);
  if (!langRecord) return { title: "Not found | Syntax" };
  return {
    title: `${langRecord.name} | Syntax`,
    description: langRecord.description,
  };
}

export default async function LanguagePage({
  params,
}: {
  params: Promise<{ locale: string; language: string }>;
}) {
  const { locale, language } = await params;
  const typedLocale = (locale === "ar" ? "ar" : "en") as Locale;
  const copy = uiCopy[typedLocale];
  const { languages, sections, topics } = await getDocsData(typedLocale, false);

  const langRecord = languages.find((l) => l.slug === language);
  if (!langRecord) notFound();

  if (langRecord.status === "coming-soon") {
    return (
      <main id="main-content" className="overview-page">
        <div className="overview-top-meta">
          <div className="breadcrumbs">
            <Link href={`/${typedLocale}`}>{copy.homeBreadcrumb}</Link>
            <Icon name="chevron-right" size={16} />
            <span>{langRecord.name}</span>
          </div>
        </div>

        <section className="overview-hero py">
          <span className="overview-icon">{langRecord.shortCode.toUpperCase()}</span>
          <div>
            <span className="kicker">{copy.comingSoon}</span>
            <h1>
              {langRecord.name} — {copy.comingSoon}
            </h1>
            <p>{langRecord.description}</p>
          </div>
        </section>

        <section className="content-section overview-content">
          <div className="coming-soon-panel max-w-[620px]">
            <span className="kicker">{copy.inProgress}</span>
            <h2 className="type-h2 mt-2">
              {copy.comingSoonHeadingPrefix} {langRecord.name}
            </h2>
            <p className="type-body coming-soon-body">
              {copy.comingSoonBodyPrefix} {langRecord.name} {copy.comingSoonBodySuffix}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/${typedLocale}/javascript`} className="btn-primary">
                <span>{copy.exploreJs}</span>
                <Icon name="arrow-right" size={16} />
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const langCode = languageSlugToCode[language as "javascript" | "typescript"];
  const langSections = sections
    .filter((s) => s.language === langCode)
    .sort((a, b) => a.order - b.order);

  const langTopics = topics
    .filter((t) => t.language === langCode && t.status === "published")
    .sort((a, b) => a.order - b.order);

  return (
    <main id="main-content" className="overview-page">
      <div className="overview-top-meta">
        <div className="breadcrumbs">
          <Link href={`/${typedLocale}`}>{copy.homeBreadcrumb}</Link>
          <Icon name="chevron-right" size={16} />
          <span>{langRecord.name}</span>
        </div>
      </div>

      <section className={`overview-hero ${langRecord.shortCode}`}>
        <span className="overview-icon" aria-label={langRecord.name}>
          <TechIcon language={langRecord.shortCode} size={42} />
        </span>
        <div>
          <span className="kicker">{langRecord.tagline}</span>
          <h1>
            {typedLocale === "ar"
              ? `${copy.documentationSuffix} ${langRecord.name}`
              : `${langRecord.name} ${copy.documentationSuffix}`}
          </h1>
          <p>{langRecord.description}</p>
          <LanguageProgress
            locale={typedLocale}
            language={langCode}
            topicSlugs={langTopics.map((t) => t.slug)}
          />
        </div>
      </section>

      <section className="content-section overview-content">
        <div className="section-heading">
          <div>
            <span className="kicker">{copy.browseTopicsKicker}</span>
            <h2>
              {copy.explorePrefix} {langRecord.name}
            </h2>
          </div>
          <p>{copy.exploreSub}</p>
        </div>

        <div className="flex flex-col gap-12">
          {langSections.map((sec) => {
            const tierTopics = langTopics.filter((t) => t.sectionSlug === sec.slug);
            if (tierTopics.length === 0) return null;
            return (
              <div key={sec.slug}>
                <h3 className="type-h2 mb-4 flex items-center gap-3">
                  <span>{sec.title}</span>
                  <span className="text-sm font-medium text-text-muted">
                    ({tierTopics.length})
                  </span>
                </h3>
                <div className="topic-grid">
                  {tierTopics.map((topic) => (
                    <Link
                      key={topic.slug}
                      href={`/${typedLocale}/${languageCodeToSlug[topic.language]}/${topic.sectionSlug}/${topic.slug}`}
                      className="topic-card no-underline text-inherit"
                    >
                      <span className={`topic-line ${topic.language}`} />
                      <div className="topic-card-top">
                        <DifficultyBadge level={topic.difficulty} locale={typedLocale} />
                        <Icon name="arrow-right" size={16} />
                      </div>
                      <h3>{topic.title}</h3>
                      <p>{topic.summary}</p>
                      <span className="lesson-count">{sec.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
