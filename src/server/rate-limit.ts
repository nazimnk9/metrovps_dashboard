import "server-only";

// Per-process limiter. Use a shared store (Redis) when running more than one instance.
const hits = new Map<string, { count: number; reset: number }>();

export function allow(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  return ++entry.count <= limit;
}
