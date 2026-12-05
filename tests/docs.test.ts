import assert from "node:assert/strict";
import { test } from "vitest";
import { arabicReferenceLabels, arabicTopics } from "../src/data/arabicTranslations";
import { initialSections, initialTopics, topicReferences } from "../src/data/docsData";
import { uiCopy } from "../src/lib/i18n";
import { highlightCode } from "../src/lib/shiki";
import { decodePlaygroundSnippet, encodePlaygroundSnippet } from "../src/lib/snippetShare";

test("all 64 topics across 10 languages/tools are divided into basics, intermediate, and advanced", () => {
  assert.equal(initialTopics.length, 64);
  for (const lang of ["js", "ts", "py"] as const) {
    const langSecs = initialSections.filter((s) => s.language === lang).map((s) => s.slug);
    assert.deepEqual(langSecs, ["basics", "intermediate", "advanced"]);

    const langTopics = initialTopics.filter((t) => t.language === lang);
    assert.equal(langTopics.length, 12);
    assert.equal(langTopics.filter((t) => t.sectionSlug === "basics").length, 4);
    assert.equal(langTopics.filter((t) => t.sectionSlug === "intermediate").length, 4);
    assert.equal(langTopics.filter((t) => t.sectionSlug === "advanced").length, 4);
  }

  for (const lang of ["react", "next", "tw", "html", "go", "rs", "sql"] as const) {
    const langSecs = initialSections.filter((s) => s.language === lang).map((s) => s.slug);
    assert.deepEqual(langSecs, ["basics", "intermediate", "advanced"]);
    const langTopics = initialTopics.filter((t) => t.language === lang);
    assert.equal(langTopics.length, 4);
  }

  for (const topic of initialTopics) {
    assert.ok(topic.summary.length > 0 && topic.summary.length <= 160, `${topic.slug} summary length`);
    const refs = topicReferences[`${topic.language}:${topic.slug}`] ?? topic.references;
    assert.ok(Array.isArray(refs) && refs.length >= 1, `missing references for ${topic.language}:${topic.slug}`);
  }
});

test("every topic has complete Arabic translations and Arabic reference labels", () => {
  for (const topic of initialTopics) {
    const key = `${topic.language}:${topic.slug}`;
    assert.ok(arabicTopics[key], `missing arabicTopics entry for ${key}`);
    assert.ok(arabicTopics[key].title.length > 0);
    assert.ok(arabicTopics[key].summary.length > 0);
    assert.ok(
      Array.isArray(arabicReferenceLabels[key]) && arabicReferenceLabels[key].length >= 1,
      `missing arabicReferenceLabels for ${key}`
    );
  }
});

test("English and Arabic uiCopy dictionaries have identical keys", () => {
  const enKeys = Object.keys(uiCopy.en).sort();
  const arKeys = Object.keys(uiCopy.ar).sort();
  assert.deepEqual(arKeys, enKeys);
});

test("Shiki highlights JS, TS, Python, React, Go, Rust, and SQL code snippets", async () => {
  const jsHtml = await highlightCode('const x = "hi";', "js");
  const tsHtml = await highlightCode('const x: string = "hi";', "ts");
  const pyHtml = await highlightCode('x = "hi"', "py");
  const reactHtml = await highlightCode('<Button label="Go" />', "react");
  const goHtml = await highlightCode('fmt.Println("hi")', "go");
  const rsHtml = await highlightCode('println!("hi");', "rs");
  const sqlHtml = await highlightCode("SELECT * FROM topics;", "sql");
  assert.ok(jsHtml.includes("shiki"));
  assert.ok(tsHtml.includes("shiki"));
  assert.ok(pyHtml.includes("shiki"));
  assert.ok(reactHtml.includes("shiki"));
  assert.ok(goHtml.includes("shiki"));
  assert.ok(rsHtml.includes("shiki"));
  assert.ok(sqlHtml.includes("shiki"));
});

test("Playground shareable snippet encode/decode roundtrips cleanly", () => {
  const token = encodePlaygroundSnippet({ lang: "ts", code: "const n: number = 7;" });
  const decoded = decodePlaygroundSnippet(token);
  assert.deepEqual(decoded, { lang: "ts", code: "const n: number = 7;" });
  assert.equal(decodePlaygroundSnippet("not-valid-base64!!!"), null);
});
