export const MAX_TRANSPILE_BYTES = 20 * 1024; // 20 KB
export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 30;

const ipHits = new Map<string, number[]>();

export function resetTranspileRateLimit() {
  ipHits.clear();
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

export function checkTranspileRateLimit(
  ip: string,
  now = Date.now()
): { allowed: boolean; retryAfterSec: number } {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipHits.get(ip) ?? []).filter((t) => t > cutoff);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    ipHits.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return { allowed: true, retryAfterSec: 0 };
}
