interface Bucket {
  count: number;
  resetAt: number;
}

const globalBucket = globalThis as typeof globalThis & {
  __mafiaLimiter?: Map<string, Bucket>;
};

const buckets: Map<string, Bucket> = (globalBucket.__mafiaLimiter ??= new Map());

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "local";
}

export function rateLimit(
  request: Request,
  scope: string,
  limit: number,
  windowMs: number,
  now: number = Date.now(),
): { ok: boolean; retryAfter: number } {
  const key = `${scope}:${clientKey(request)}`;
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  if (bucket.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { ok: true, retryAfter: 0 };
}

export function resetRateLimits(): void {
  buckets.clear();
}
