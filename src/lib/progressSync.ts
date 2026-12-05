export type ProgressState = {
  learnedTopics: string[];
  bookmarkedTopics: string[];
  streakCount: number;
  streakLastDate: string | null;
};

export const LEARNED_KEY = "syntax-learned-topics";
export const BOOKMARKS_KEY = "syntax-bookmarked-topics";
export const STREAK_KEY = "syntax-learning-streak";
export const SYNC_ID_KEY = "syntax-sync-id";

export function isValidSyncId(syncId: unknown): syncId is string {
  return typeof syncId === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(syncId);
}

export function sanitizeTopicKeys(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  for (const item of input) {
    if (typeof item === "string" && item.length > 0 && item.length <= 120) {
      seen.add(item);
      if (seen.size >= 500) break;
    }
  }
  return Array.from(seen);
}

export function mergeProgressState(local: ProgressState, remote: ProgressState): ProgressState {
  const learnedSet = new Set([...local.learnedTopics, ...remote.learnedTopics]);
  const bookmarkSet = new Set([...local.bookmarkedTopics, ...remote.bookmarkedTopics]);

  let streakCount = local.streakCount;
  let streakLastDate = local.streakLastDate;

  if (remote.streakLastDate && (!streakLastDate || remote.streakLastDate > streakLastDate)) {
    streakLastDate = remote.streakLastDate;
    streakCount = Math.max(local.streakCount, remote.streakCount);
  } else if (remote.streakLastDate === streakLastDate) {
    streakCount = Math.max(local.streakCount, remote.streakCount);
  }

  return {
    learnedTopics: Array.from(learnedSet),
    bookmarkedTopics: Array.from(bookmarkSet),
    streakCount,
    streakLastDate,
  };
}

export function getOrCreateSyncId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const existing = localStorage.getItem(SYNC_ID_KEY);
    if (isValidSyncId(existing)) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `sync-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(SYNC_ID_KEY, generated);
    return generated;
  } catch {
    return null;
  }
}

export function readLocalProgress(): ProgressState {
  if (typeof window === "undefined") {
    return { learnedTopics: [], bookmarkedTopics: [], streakCount: 0, streakLastDate: null };
  }
  try {
    const learnedTopics = sanitizeTopicKeys(
      JSON.parse(localStorage.getItem(LEARNED_KEY) || "[]")
    );
    const bookmarkedTopics = sanitizeTopicKeys(
      JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]")
    );
    const streakRaw = localStorage.getItem(STREAK_KEY);
    const streakParsed = streakRaw
      ? (JSON.parse(streakRaw) as { count?: number; lastDate?: string })
      : null;
    const streakCount =
      typeof streakParsed?.count === "number" && streakParsed.count > 0 ? streakParsed.count : 0;
    const streakLastDate =
      typeof streakParsed?.lastDate === "string" ? streakParsed.lastDate : null;

    return { learnedTopics, bookmarkedTopics, streakCount, streakLastDate };
  } catch {
    return { learnedTopics: [], bookmarkedTopics: [], streakCount: 0, streakLastDate: null };
  }
}

export function writeLocalProgress(state: ProgressState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LEARNED_KEY, JSON.stringify(state.learnedTopics));
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(state.bookmarkedTopics));
    if (state.streakCount > 0 && state.streakLastDate) {
      localStorage.setItem(
        STREAK_KEY,
        JSON.stringify({ count: state.streakCount, lastDate: state.streakLastDate })
      );
    }
  } catch {}
}

let hasHydratedCloud = false;

export async function syncProgressFromCloud(): Promise<ProgressState | null> {
  if (typeof window === "undefined" || hasHydratedCloud) return null;
  const syncId = getOrCreateSyncId();
  if (!syncId) return null;
  hasHydratedCloud = true;

  try {
    const res = await fetch(`/api/progress?syncId=${encodeURIComponent(syncId)}`);
    if (!res.ok) return null;
    const remote = (await res.json()) as Partial<ProgressState>;
    const local = readLocalProgress();
    const merged = mergeProgressState(local, {
      learnedTopics: sanitizeTopicKeys(remote.learnedTopics),
      bookmarkedTopics: sanitizeTopicKeys(remote.bookmarkedTopics),
      streakCount: typeof remote.streakCount === "number" ? remote.streakCount : 0,
      streakLastDate: typeof remote.streakLastDate === "string" ? remote.streakLastDate : null,
    });
    writeLocalProgress(merged);
    window.dispatchEvent(new Event("syntax-learned-changed"));
    window.dispatchEvent(new Event("syntax-bookmarks-changed"));
    return merged;
  } catch {
    return null;
  }
}

export async function pushProgressToCloud(state?: ProgressState): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const syncId = getOrCreateSyncId();
  if (!syncId) return false;
  const payload = state ?? readLocalProgress();
  try {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ syncId, ...payload }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function resetCloudHydrationForTest() {
  hasHydratedCloud = false;
}
