import { NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";
import { isValidSyncId, sanitizeTopicKeys } from "@/lib/progressSync";

type PoolLike = {
  query: (sql: string, params: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;
};

let ensureTablePromise: Promise<void> | null = null;

async function getPool(): Promise<PoolLike | null> {
  if (!process.env.DATABASE_URI && !process.env.DATABASE_URL) return null;
  const payload = await getPayload({ config });
  const pool = ((payload.db as { pool?: PoolLike }).pool) ?? null;
  if (!pool) return null;
  if (!ensureTablePromise) {
    ensureTablePromise = pool
      .query(
        `CREATE TABLE IF NOT EXISTS "learner_progress" (
          "sync_id" TEXT PRIMARY KEY,
          "learned_topics" JSONB NOT NULL DEFAULT '[]'::jsonb,
          "bookmarked_topics" JSONB NOT NULL DEFAULT '[]'::jsonb,
          "streak_count" INTEGER NOT NULL DEFAULT 0,
          "streak_last_date" TEXT,
          "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`,
        []
      )
      .then(() => undefined)
      .catch((err) => {
        ensureTablePromise = null;
        throw err;
      });
  }
  await ensureTablePromise;
  return pool;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const syncId = searchParams.get("syncId") || "";
  if (!isValidSyncId(syncId)) {
    return NextResponse.json({ error: "Invalid syncId." }, { status: 400 });
  }

  try {
    const pool = await getPool();
    if (!pool) {
      return NextResponse.json({
        learnedTopics: [],
        bookmarkedTopics: [],
        streakCount: 0,
        streakLastDate: null,
      });
    }

    const { rows } = await pool.query(
      `SELECT learned_topics, bookmarked_topics, streak_count, streak_last_date FROM "learner_progress" WHERE "sync_id" = $1 LIMIT 1`,
      [syncId]
    );
    const row = rows[0];
    if (!row) {
      return NextResponse.json({
        learnedTopics: [],
        bookmarkedTopics: [],
        streakCount: 0,
        streakLastDate: null,
      });
    }

    return NextResponse.json({
      learnedTopics: sanitizeTopicKeys(row.learned_topics),
      bookmarkedTopics: sanitizeTopicKeys(row.bookmarked_topics),
      streakCount: Number(row.streak_count || 0),
      streakLastDate: typeof row.streak_last_date === "string" ? row.streak_last_date : null,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load progress." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON body." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  const raw = body as {
    syncId?: unknown;
    learnedTopics?: unknown;
    bookmarkedTopics?: unknown;
    streakCount?: unknown;
    streakLastDate?: unknown;
  };

  if (!isValidSyncId(raw.syncId)) {
    return NextResponse.json({ error: "Invalid syncId." }, { status: 400 });
  }

  const learnedTopics = sanitizeTopicKeys(raw.learnedTopics);
  const bookmarkedTopics = sanitizeTopicKeys(raw.bookmarkedTopics);
  const streakCount =
    typeof raw.streakCount === "number" && Number.isFinite(raw.streakCount)
      ? Math.max(0, Math.min(10000, Math.floor(raw.streakCount)))
      : 0;
  const streakLastDate =
    typeof raw.streakLastDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.streakLastDate)
      ? raw.streakLastDate
      : null;

  try {
    const pool = await getPool();
    if (!pool) {
      return NextResponse.json({ ok: true, synced: false });
    }

    await pool.query(
      `INSERT INTO "learner_progress" ("sync_id", "learned_topics", "bookmarked_topics", "streak_count", "streak_last_date", "updated_at")
       VALUES ($1, $2::jsonb, $3::jsonb, $4, $5, now())
       ON CONFLICT ("sync_id") DO UPDATE SET
         "learned_topics" = EXCLUDED."learned_topics",
         "bookmarked_topics" = EXCLUDED."bookmarked_topics",
         "streak_count" = EXCLUDED."streak_count",
         "streak_last_date" = EXCLUDED."streak_last_date",
         "updated_at" = now()`,
      [raw.syncId, JSON.stringify(learnedTopics), JSON.stringify(bookmarkedTopics), streakCount, streakLastDate]
    );

    return NextResponse.json({ ok: true, synced: true });
  } catch {
    return NextResponse.json({ error: "Failed to save progress." }, { status: 500 });
  }
}
