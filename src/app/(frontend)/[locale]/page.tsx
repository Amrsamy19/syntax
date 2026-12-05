import Link from "next/link";
import Icon from "@/components/Icon";
import { HeroSearchButton } from "@/components/InteractiveTopicWidgets";
import { DifficultyBadge } from "@/components/UI";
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
  const { languages, sections, topics } = await getDocsData(typedLocale, false);

  const publishedTopics = topics.filter((t) => t.status === "published");
  const featured = [
    ...publishedTopics.filter((t) => t.language === "js").slice(0, 2),
    ...publishedTopics.filter((t) => t.language === "ts").slice(0, 2),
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
      </section>

      <section className="content-section languages">
        <div className="section-heading">
          <div>
            <span className="kicker">{copy.languagesKicker}</span>
            <h2>{copy.chooseLanguage}</h2>
          </div>
          <p>{copy.languagesSub}</p>
        </div>
        <div className="language-grid">
          {languages.map((lang) => {
            const count =
              lang.status === "coming-soon"
                ? 0
                : publishedTopics.filter((t) => languageCodeToSlug[t.language] === lang.slug).length;
            const isSoon = lang.status === "coming-soon";
            return (
              <Link
                key={lang.slug}
                href={`/${typedLocale}/${lang.slug}`}
                className={`language-card ${lang.shortCode} ${isSoon ? "coming-soon" : ""}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className="language-top">
                  <span className="language-icon">{lang.shortCode.toUpperCase()}</span>
                  {isSoon ? (
                    <span className="soon-label">{copy.comingSoon}</span>
                  ) : (
                    <span className="card-arrow">
                      <Icon name="arrow-right" size={18} />
                    </span>
                  )}
                </div>
                <div>
                  <h3>{lang.name}</h3>
                  <p>{lang.description}</p>
                </div>
                <div className="card-meta">
                  <span>
                    <Icon name="book" size={16} />{" "}
                    {isSoon
                      ? copy.inProgress
                      : `${count} ${count === 1 ? copy.topicSingular : copy.topicPlural}`}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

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
