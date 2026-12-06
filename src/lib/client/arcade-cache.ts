import type { ArcadeGame } from "@/lib/arcade/catalog";
import { ARCADE_CACHE_TTL_MS } from "@/lib/arcade/config";

export const ARCADE_CLIENT_CACHE_KEY = "arcade:catalog:v1";

export interface ArcadeCachePayload {
  at: number;
  games: ArcadeGame[];
}

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function readArcadeCache(
  storage: StorageLike | null,
  now = Date.now(),
): ArcadeCachePayload | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(ARCADE_CLIENT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ArcadeCachePayload>;
    if (typeof parsed?.at !== "number" || !Array.isArray(parsed.games)) return null;
    if (now - parsed.at > ARCADE_CACHE_TTL_MS) {
      storage.removeItem(ARCADE_CLIENT_CACHE_KEY);
      return null;
    }
    return { at: parsed.at, games: parsed.games as ArcadeGame[] };
  } catch {
    return null;
  }
}

export function writeArcadeCache(
  storage: StorageLike | null,
  games: ArcadeGame[],
  now = Date.now(),
): void {
  if (!storage) return;
  try {
    storage.setItem(ARCADE_CLIENT_CACHE_KEY, JSON.stringify({ at: now, games }));
  } catch {
    // A full or blocked storage only costs one extra request.
  }
}
