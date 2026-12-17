import "server-only";
/**
 * Best-effort in-memory rate limiter (per server instance).
 * For high traffic, swap for Upstash Redis or Vercel KV with the same signature.
 */
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, limit = 10, windowMs = 60_000) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || h.reset < now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  h.n += 1;
  return h.n <= limit;
}
export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
