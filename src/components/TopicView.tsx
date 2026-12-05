"use client";

import Link from "next/link";
import {
  languageCodeToSlug,
  templateSections,
  type SectionRecord,
  type Topic,
} from "@/data/docsData";
import { templateSectionLabels, uiCopy, type Locale } from "@/lib/i18n";
import ConceptDiagram from "./ConceptDiagram";
import Icon from "./Icon";
import {
  BookmarkButton,
  CheckpointQuiz,
  CodingChallenge,
  InteractiveCode,
  MarkAsLearnedButton,
  ReadingProgressBar,
  TopicInteractiveChrome,
} from "./InteractiveTopicWidgets";
import { Callout, DifficultyBadge } from "./UI";

export default function TopicView({
  locale,
  topic,
  sections,
  topics,
  isDraftPreview,
}: {
  locale: Locale;
  topic: Topic;
  sections: SectionRecord[];
  topics: Topic[];
  isDraftPreview: boolean;
}) {
  const chrome = TopicInteractiveChrome({ locale, topic, sections, topics });

  const copy = uiCopy[locale];
  const secLabels = templateSectionLabels[locale];
  const langLabel =
    topic.language === "js"
      ? locale === "ar"
        ? "جافاسكربت"
        : "JavaScript"
      : topic.language === "py"
        ? locale === "ar"
          ? "بايثون"
          : "Python"
        : locale === "ar"
          ? "تايب سكربت"
          : "TypeScript";

  const sectionTitle =
    sections.find((s) => s.language === topic.language && s.slug === topic.sectionSlug)?.title ??
    topic.sectionSlug;

  const langTopicsOrdered = topics
    .filter((t) => t.language === topic.language && (isDraftPreview || t.status === "published"))
    .sort((a, b) => a.order - b.order);

  const currentIdx = langTopicsOrdered.findIndex((t) => t.slug === topic.slug);
  const previousTopic = currentIdx > 0 ? langTopicsOrdered[currentIdx - 1] : null;
  const nextTopic =
    currentIdx >= 0 && currentIdx < langTopicsOrdered.length - 1
      ? langTopicsOrdered[currentIdx + 1]
      : null;

  const relatedTopics = topic.relatedTopicSlugs
    .map((slug) => topics.find((t) => t.language === topic.language && t.slug === slug))
    .filter((t): t is Topic => Boolean(t));

  return (
    <main id="main-content" className={`topic-main ${isDraftPreview || topic.status === "draft" ? "has-draft" : ""}`}>
      <ReadingProgressBar language={topic.language} />
      {(isDraftPreview || topic.status === "draft") && (
        <div className="draft-banner" role="status">
          <Icon name="info" size={16} />
          <span>{copy.draftBannerText}</span>
          <Link href={`/api/preview?exit=1&locale=${locale}`}>
            <button type="button">{copy.exitPreview}</button>
          </Link>
        </div>
      )}

      {chrome.browseButton}

      <div className={`topic-layout ${topic.language}`}>
        {chrome.desktopSidebar}

        <article className="article">
          <div className="article-topline">
            <div className="breadcrumbs">
              <Link href={`/${locale}/${languageCodeToSlug[topic.language]}`}>
                {langLabel}
              </Link>
              <Icon name="chevron-right" size={16} />
              <span>{sectionTitle}</span>
            </div>
            {chrome.languageSwitch}
          </div>

          <div className="article-title">
            <div>
              <DifficultyBadge level={topic.difficulty} locale={locale} />
              <span className="read-time">
                <Icon name="clock" size={16} />
                <span>{topic.readTime}</span>
              </span>
            </div>
            <h1>{topic.title}</h1>
            <p>{topic.summary}</p>
            <div className="article-meta">
              <span>{copy.lastUpdatedPrefix} {topic.lastUpdated}</span>
              <Link href="/admin/collections/topics">
                <Icon name="edit" size={16} />
                <span>{copy.editThisPage}</span>
              </Link>
            </div>
          </div>

          {chrome.mobileOnThisPage}

          <hr />

          {templateSections.map((sec) => {
            const secBlocks = topic.blocks.filter((b) => b.section === sec.key);
            return (
              <section key={sec.key} id={sec.key}>
                <h2>
                  <span>{secLabels[sec.key]}</span>
                  <a className="heading-anchor" href={`#${sec.key}`} aria-label={`Link to ${secLabels[sec.key]}`}>
                    <Icon name="link" size={16} />
                  </a>
                </h2>

                {secBlocks.map((block) => {
                  if (block.type === "richText") {
                    return block.paragraphs.map((p, idx) => <p key={`${block.id}-${idx}`}>{p}</p>);
                  }
                  if (block.type === "code") {
                    return (
                      <InteractiveCode
                        key={block.id}
                        locale={locale}
                        language={topic.language}
                        filename={block.filename}
                        jsCode={block.jsCode}
                        tsCode={block.tsCode}
                        jsPlain={block.jsPlain}
                        tsPlain={block.tsPlain}
                        jsHtml={block.jsHtml}
                        tsHtml={block.tsHtml}
                        highlightedLines={block.highlightedLines}
                        expectedOutput={
                          block.expectedOutput ??
                          (sec.key === "example" ? copy.consoleOutputHint : undefined)
                        }
                      />
                    );
                  }
                  if (block.type === "snippetRef") {
                    return (
                      <InteractiveCode
                        key={block.id}
                        locale={locale}
                        language={block.language}
                        filename={block.title}
                        jsCode={[]}
                        tsCode={[]}
                        jsPlain={block.code}
                        tsPlain={block.code}
                        jsHtml={block.html}
                        tsHtml={block.html}
                        highlightedLines={[]}
                        expectedOutput={block.expectedOutput}
                      />
                    );
                  }
                  if (block.type === "checkpoint") {
                    return (
                      <CheckpointQuiz
                        key={block.id}
                        locale={locale}
                        question={block.question}
                        options={block.options}
                        correctIndex={block.correctIndex}
                        explanation={block.explanation}
                      />
                    );
                  }
                  if (block.type === "challenge") {
                    return (
                      <CodingChallenge
                        key={block.id}
                        locale={locale}
                        title={block.title}
                        prompt={block.prompt}
                        language={block.language}
                        starterCode={block.starterCode}
                        solutionCode={block.solutionCode}
                        testCases={block.testCases}
                      />
                    );
                  }
                  if (block.type === "diagram") {
                    return (
                      <ConceptDiagram
                        key={block.id}
                        locale={locale}
                        kind={block.kind}
                        title={block.title}
                      />
                    );
                  }
                  return (
                    <Callout key={block.id} type={block.variant} title={block.title}>
                      {block.body}
                    </Callout>
                  );
                })}

                {sec.key === "see-also" && (
                  <>
                    <div className="see-also">
                      {relatedTopics.map((rel) => (
                        <Link
                          key={`${rel.language}-${rel.slug}`}
                          href={`/${locale}/${languageCodeToSlug[rel.language]}/${rel.sectionSlug}/${rel.slug}`}
                          style={{ display: "contents" }}
                        >
                          <button type="button">
                            <span>{rel.title}</span>
                            <small>{rel.summary}</small>
                          </button>
                        </Link>
                      ))}
                    </div>

                    {topic.references && topic.references.length > 0 && (
                      <div style={{ marginTop: "var(--space-24)" }}>
                        <span className="kicker">{copy.officialReferences}</span>
                        <div
                          style={{
                            marginTop: "var(--space-12)",
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "var(--space-12)",
                          }}
                        >
                          {topic.references.map((ref) => (
                            <a
                              key={ref.url}
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-secondary"
                              style={{ textDecoration: "none" }}
                            >
                              <span>{ref.label}</span>
                              <Icon name="external-link" size={16} />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>
            );
          })}

          {!topic.blocks.some((b) => b.type === "checkpoint") && (
            <CheckpointQuiz
              locale={locale}
              question={`${copy.quickCheckPrefix} ${topic.title} (${langLabel})?`}
              options={[copy.quickCheckOptionA, copy.quickCheckOptionB]}
              correctIndex={0}
              explanation={topic.summary}
            />
          )}

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--space-12)", marginTop: "var(--space-24)" }}>
            <MarkAsLearnedButton
              topicKey={`${topic.language}:${topic.slug}`}
              locale={locale}
              nextTopicHref={
                nextTopic
                  ? `/${locale}/${languageCodeToSlug[nextTopic.language]}/${nextTopic.sectionSlug}/${nextTopic.slug}`
                  : undefined
              }
              nextTopicTitle={nextTopic?.title}
            />
            <BookmarkButton topicKey={`${topic.language}:${topic.slug}`} locale={locale} />
          </div>

          {(previousTopic || nextTopic) && (
            <div className="pager">
              {previousTopic ? (
                <Link
                  href={`/${locale}/${languageCodeToSlug[previousTopic.language]}/${previousTopic.sectionSlug}/${previousTopic.slug}`}
                  style={{ display: "contents" }}
                >
                  <button type="button">
                    <small>{copy.previous}</small>
                    <span>
                      <Icon name="arrow-left" size={16} />
                      <span>{previousTopic.title}</span>
                    </span>
                  </button>
                </Link>
              ) : (
                <div />
              )}
              {nextTopic && (
                <Link
                  href={`/${locale}/${languageCodeToSlug[nextTopic.language]}/${nextTopic.sectionSlug}/${nextTopic.slug}`}
                  style={{ display: "contents" }}
                >
                  <button type="button" className="next">
                    <small>{copy.next}</small>
                    <span>
                      <span>{nextTopic.title}</span>
                      <Icon name="arrow-right" size={16} />
                    </span>
                  </button>
                </Link>
              )}
            </div>
          )}
        </article>

        {chrome.desktopToc}
      </div>
    </main>
  );
}
