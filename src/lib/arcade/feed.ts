import {
  ARCADE_CACHE_TTL_MS,
  ARCADE_FALLBACK_TTL_MS,
  ARCADE_FEED_SIZE,
  ARCADE_FEED_URL,
  ARCADE_LIMIT,
} from "./config";
import { buildArcadeCatalog, type ArcadeGame, type RawArcadeGame } from "./catalog";
import { FALLBACK_GAMES } from "./fallback";

export interface ArcadeCatalogResult {
  games: ArcadeGame[];
  source: "feed" | "fallback";
  fetchedAt: number;
}

type Fetcher = (input: URL, init: RequestInit) => Promise<Response>;

export function feedRequestUrl(): URL {
  const url = new URL(ARCADE_FEED_URL);
  if (!url.searchParams.has("format")) url.searchParams.set("format", "0");
  if (!url.searchParams.has("num")) url.searchParams.set("num", String(ARCADE_FEED_SIZE));
  const publisher = process.env.ARCADE_PUBLISHER_ID;
  if (publisher) url.searchParams.set("pubid", publisher);
  return url;
}

export async function fetchArcadeFeed(fetcher: Fetcher = fetch): Promise<RawArcadeGame[]> {
  const response = await fetcher(feedRequestUrl(), {
    cache: "no-store",
    headers: {
      accept: "application/json",
      ...(process.env.ARCADE_API_KEY ? { authorization: `Bearer ${process.env.ARCADE_API_KEY}` } : {}),
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Arcade feed responded ${response.status}`);
  }
  const payload: unknown = await response.json();
  if (!Array.isArray(payload)) {
    throw new Error("Arcade feed did not return a list");
  }
  return payload as RawArcadeGame[];
}

interface CacheSlot {
  result: ArcadeCatalogResult;
  expiresAt: number;
}

let slot: CacheSlot | null = null;
let inflight: Promise<ArcadeCatalogResult> | null = null;

async function loadCatalog(): Promise<ArcadeCatalogResult> {
  try {
    const raw = await fetchArcadeFeed();
    const games = buildArcadeCatalog(raw, ARCADE_LIMIT);
    if (games.length < 5) throw new Error("Arcade feed returned too few playable games");
    return { games, source: "feed", fetchedAt: Date.now() };
  } catch (error) {
    console.warn(
      "[arcade] distributor feed unavailable, serving the bundled list:",
      error instanceof Error ? error.message : error,
    );
    return { games: FALLBACK_GAMES.slice(0, ARCADE_LIMIT), source: "fallback", fetchedAt: Date.now() };
  }
}

export async function getArcadeCatalog(now = Date.now()): Promise<ArcadeCatalogResult> {
  if (slot && slot.expiresAt > now) return slot.result;
  if (inflight) return inflight;

  inflight = loadCatalog()
    .then((result) => {
      const ttl = result.source === "feed" ? ARCADE_CACHE_TTL_MS : ARCADE_FALLBACK_TTL_MS;
      slot = { result, expiresAt: Date.now() + ttl };
      return result;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

export function resetArcadeCache(): void {
  slot = null;
  inflight = null;
}
