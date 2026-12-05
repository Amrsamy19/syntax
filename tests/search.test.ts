import assert from "node:assert/strict";
import { describe, test } from "vitest";
import { rankTopicsInMemory } from "../src/lib/searchEngine";
import { buildHighlightedSegments, normalizeArabic, normalizeSearchText } from "../src/lib/searchNormalize";

describe("Arabic Search Normalization & Ranking", () => {
  test("strips tashkeel, tatweel, and normalizes alef, ya, and taa marbuta", () => {
    assert.equal(normalizeArabic("دَالَّةٌ"), "داله");
    assert.equal(normalizeArabic("إِغْلَاق"), "اغلاق");
    assert.equal(normalizeArabic("أَنْوَاع"), "انواع");
    assert.equal(normalizeArabic("آلِيَّة"), "اليه");
    assert.equal(normalizeArabic("مـصـفـوفـة"), "مصفوفه");
    assert.equal(normalizeArabic("مُحْتَوَى"), "محتوي");
    assert.equal(normalizeSearchText("  الدَّوال   Function  "), "الدوال function");
  });

  test("highlights Arabic matches across diacritics and alef variants", () => {
    const segs = buildHighlightedSegments("الأنواع الأساسية في تايب سكربت", "انواع");
    assert.ok(segs.some((s) => s.highlight && s.text.includes("أنواع")));
  });

  test("finds expected Arabic topics with and without diacritics", () => {
    const withDiacritics = rankTopicsInMemory("الدَّوَال", "ar");
    const withoutDiacritics = rankTopicsInMemory("الدوال", "ar");
    assert.ok(withDiacritics.length > 0);
    assert.equal(withDiacritics[0].slug, withoutDiacritics[0].slug);
    assert.equal(withDiacritics[0].slug, "functions");
  });

  test("handles alef and taa marbuta variants accurately", () => {
    const closuresHits = rankTopicsInMemory("اغلاق", "ar");
    assert.ok(closuresHits.some((h) => h.slug === "scope"));

    const arraysHits = rankTopicsInMemory("مصفوفات", "ar");
    assert.ok(arraysHits.some((h) => h.slug === "objects-and-arrays"));

    const alefHits = rankTopicsInMemory("انواع", "ar");
    assert.ok(alefHits.some((h) => h.slug === "types-and-interfaces" || h.slug === "py-variables"));
  });

  test("supports mixed Arabic + English queries like 'الدوال function'", () => {
    const mixed = rankTopicsInMemory("الدوال functions", "ar");
    assert.ok(mixed.length > 0);
    assert.equal(mixed[0].slug, "functions");
  });
});
