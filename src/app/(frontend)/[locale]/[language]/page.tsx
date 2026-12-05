import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import { LanguageProgress } from "@/components/InteractiveTopicWidgets";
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
          <div
            style={{
              maxWidth: 620,
              padding: "var(--space-32)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-xl)",
              background: "var(--surface)",
            }}
          >
            <span className="kicker">{copy.inProgress}</span>
            <h2 className="type-h2" style={{ marginTop: "var(--space-8)" }}>
              {copy.comingSoonHeadingPrefix} {langRecord.name}
            </h2>
            <p className="type-body" style={{ marginTop: "var(--space-12)", color: "var(--text-muted)" }}>
              {copy.comingSoonBodyPrefix} {langRecord.name} {copy.comingSoonBodySuffix}
            </p>
            <div style={{ marginTop: "var(--space-24)", display: "flex", flexWrap: "wrap", gap: "var(--space-12)" }}>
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
        <span className="overview-icon">{langRecord.shortCode.toUpperCase()}</span>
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

        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-48)" }}>
          {langSections.map((sec) => {
            const tierTopics = langTopics.filter((t) => t.sectionSlug === sec.slug);
            if (tierTopics.length === 0) return null;
            return (
              <div key={sec.slug}>
                <h3
                  className="type-h2"
                  style={{ marginBottom: "var(--space-16)", display: "flex", alignItems: "center", gap: "var(--space-12)" }}
                >
                  <span>{sec.title}</span>
                  <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--text-muted)" }}>
                    ({tierTopics.length})
                  </span>
                </h3>
                <div className="topic-grid">
                  {tierTopics.map((topic) => (
                    <Link
                      key={topic.slug}
                      href={`/${typedLocale}/${languageCodeToSlug[topic.language]}/${topic.sectionSlug}/${topic.slug}`}
                      className="topic-card"
                      style={{ textDecoration: "none", color: "inherit" }}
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
