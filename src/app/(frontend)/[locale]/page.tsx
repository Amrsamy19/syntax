import Link from "next/link";
import HomeInteractiveShowcase from "@/components/HomeInteractiveShowcase";
import Icon from "@/components/Icon";
import { HeroSearchButton } from "@/components/InteractiveTopicWidgets";
import { DifficultyBadge, LanguageBadge } from "@/components/UI";
import { languageCodeToSlug, templateSections, type Topic } from "@/data/docsData";
import { getDocsData } from "@/lib/docsService";
import { templateSectionLabels, uiCopy, type Locale } from "@/lib/i18n";

export default async function LocaleLandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const typedLocale = (locale === "ar" ? "ar" : "en") as Locale;
  const copy = uiCopy[typedLocale];
  const secLabels = templateSectionLabels[typedLocale];
  const { sections, topics } = await getDocsData(typedLocale, false);

  const publishedTopics = topics.filter((t) => t.status === "published");
  const featured = [
    ...publishedTopics.filter((t) => t.language === "js").slice(0, 2),
    ...publishedTopics.filter((t) => t.language === "ts").slice(0, 2),
    ...publishedTopics.filter((t) => t.language === "py").slice(0, 2),
  ];

  const getSectionTitle = (topic: Topic) =>
    sections.find((s) => s.language === topic.language && s.slug === topic.sectionSlug)?.title ??
    topic.sectionSlug;

  return (
    <main id="main-content">
      <section className="hero">
        <div className="eyebrow">
          <span className="status-dot" />
          <span>{copy.heroEyebrow}</span>
        </div>
        <h1>
          {copy.heroTitleTop}
          <br />
          <span>{copy.heroTitleBottom}</span>
        </h1>
        <p>{copy.heroSubtitle}</p>
        <HeroSearchButton placeholder={copy.searchPlaceholder} />
        <div className="hero-ctas">
          <Link href={`/${typedLocale}/playground`} className="btn-primary no-underline">
            <Icon name="edit" size={16} />
            <span>{copy.tryPlayground}</span>
          </Link>
          <Link href={`/${typedLocale}/cheatsheets`} className="btn-secondary no-underline">
            <Icon name="bookmark" size={16} />
            <span>{copy.cheatSheetsNav}</span>
          </Link>
        </div>
      </section>

      <HomeInteractiveShowcase locale={typedLocale} />

      <section className="content-section popular">
        <div className="section-heading">
          <div>
            <span className="kicker">{copy.startHereKicker}</span>
            <h2>{copy.essentialTopics}</h2>
          </div>
          <Link href={`/${typedLocale}/javascript`} className="text-button">
            <span>{copy.browseAll}</span>
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
        <div className="popular-grid">
          {featured.map((topic) => (
            <Link
              key={`${topic.language}-${topic.slug}`}
              href={`/${typedLocale}/${languageCodeToSlug[topic.language]}/${topic.sectionSlug}/${topic.slug}`}
              className="topic-card no-underline text-inherit"
            >
              <span className={`topic-line ${topic.language}`} />
              <div className="topic-card-top">
                <div className="inline-actions-wrap">
                  <LanguageBadge language={topic.language} />
                  <DifficultyBadge level={topic.difficulty} locale={typedLocale} />
                </div>
                <Icon name="arrow-right" size={16} />
              </div>
              <h3>{topic.title}</h3>
              <p>{topic.summary}</p>
              <span className="lesson-count">{getSectionTitle(topic)}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="writing-strip">
        <div>
          <span className="kicker">{copy.structureKicker}</span>
          <h2>{copy.howWritten}</h2>
          <p>{copy.whatToExpect}</p>
        </div>
        <div className="template-grid">
          {templateSections.map((section, index) => (
            <div className="template-step-card" key={section.key}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{secLabels[section.key]}</strong>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
