// @vitest-environment jsdom
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test, vi } from "vitest";
import { GET as progressGet, POST as progressPost } from "../src/app/api/progress/route";
import {
  getOrCreateSyncId,
  isValidSyncId,
  mergeProgressState,
  pushProgressToCloud,
  readLocalProgress,
  resetCloudHydrationForTest,
  sanitizeTopicKeys,
  syncProgressFromCloud,
} from "../src/lib/progressSync";

describe("Cloud Progress Sync", () => {
  beforeEach(() => {
    localStorage.clear();
    resetCloudHydrationForTest();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test("validates syncIds and sanitizes topic key lists", () => {
    assert.equal(isValidSyncId("short"), false);
    assert.equal(isValidSyncId("valid-sync-id-1234"), true);
    assert.deepEqual(sanitizeTopicKeys(["js:functions", "js:functions", 42, ""]), ["js:functions"]);
  });

  test("merges local and remote progress keeping union and freshest streak", () => {
    const merged = mergeProgressState(
      {
        learnedTopics: ["js:functions"],
        bookmarkedTopics: ["ts:generics"],
        streakCount: 2,
        streakLastDate: "2026-12-04",
      },
      {
        learnedTopics: ["js:functions", "py:py-variables"],
        bookmarkedTopics: ["js:scope"],
        streakCount: 4,
        streakLastDate: "2026-12-05",
      }
    );
    assert.deepEqual(merged.learnedTopics, ["js:functions", "py:py-variables"]);
    assert.deepEqual(merged.bookmarkedTopics, ["ts:generics", "js:scope"]);
    assert.equal(merged.streakCount, 4);
    assert.equal(merged.streakLastDate, "2026-12-05");
  });

  test("syncs from and pushes to /api/progress cleanly", async () => {
    const syncId = getOrCreateSyncId();
    assert.ok(syncId && isValidSyncId(syncId));

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          learnedTopics: ["ts:generics"],
          bookmarkedTopics: ["js:functions"],
          streakCount: 3,
          streakLastDate: "2026-12-05",
        }),
      })
    );

    const synced = await syncProgressFromCloud();
    assert.ok(synced?.learnedTopics.includes("ts:generics"));
    assert.ok(readLocalProgress().bookmarkedTopics.includes("js:functions"));

    const pushed = await pushProgressToCloud();
    assert.equal(pushed, true);
  });

  test("/api/progress validates bad syncId and malformed POST body", async () => {
    const badGet = await progressGet(new Request("http://localhost:8443/api/progress?syncId=bad"));
    assert.equal(badGet.status, 400);

    const badPost = await progressPost(
      new Request("http://localhost:8443/api/progress", {
        method: "POST",
        body: "{bad",
      })
    );
    assert.equal(badPost.status, 400);
  });
});
