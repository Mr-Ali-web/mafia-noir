import { ARCADE_CATEGORY_ORDER, ARCADE_EMBED_HOSTS, ARCADE_THUMB_HOSTS } from "./config";

export type ArcadeOrientation = "landscape" | "portrait" | "square";

export interface ArcadeGame {
  id: string;
  title: string;
  category: string;
  description: string;
  thumb: string;
  src: string;
  orientation: ArcadeOrientation;
}

export interface RawArcadeGame {
  id?: unknown;
  title?: unknown;
  category?: unknown;
  description?: unknown;
  url?: unknown;
  thumb?: unknown;
  width?: unknown;
  height?: unknown;
}

export function thumbnailUnavailable(image: {
  complete: boolean;
  naturalWidth: number;
}): boolean {
  return image.complete && image.naturalWidth === 0;
}

function safeUrl(value: unknown, hosts: readonly string[]): string | null {
  if (typeof value !== "string" || value.length === 0) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (!hosts.includes(url.hostname)) return null;
    url.username = "";
    url.password = "";
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

function orientationOf(width: unknown, height: unknown): ArcadeOrientation {
  const w = Number(width);
  const h = Number(height);
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return "landscape";
  if (w > h) return "landscape";
  if (h > w) return "portrait";
  return "square";
}

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

export function normalizeArcadeGame(raw: RawArcadeGame): ArcadeGame | null {
  const id = typeof raw.id === "string" || typeof raw.id === "number" ? String(raw.id).trim() : "";
  if (!/^\d{1,12}$/.test(id)) return null;

  const title = cleanText(raw.title, 80);
  if (title.length === 0) return null;

  const src = safeUrl(raw.url, ARCADE_EMBED_HOSTS);
  if (!src) return null;

  const thumb = safeUrl(raw.thumb, ARCADE_THUMB_HOSTS);
  if (!thumb) return null;

  return {
    id,
    title,
    category: cleanText(raw.category, 24) || "Arcade",
    description: cleanText(raw.description, 160),
    thumb,
    src,
    orientation: orientationOf(raw.width, raw.height),
  };
}

export function buildArcadeCatalog(raw: RawArcadeGame[], limit = 20): ArcadeGame[] {
  const seen = new Set<string>();
  const games: ArcadeGame[] = [];
  for (const entry of raw) {
    const game = normalizeArcadeGame(entry);
    if (!game || seen.has(game.id)) continue;
    seen.add(game.id);
    games.push(game);
  }
  return selectBalanced(games, limit);
}

export function selectBalanced(games: ArcadeGame[], limit: number): ArcadeGame[] {
  if (games.length <= limit) return games.slice(0, limit);

  const buckets = new Map<string, ArcadeGame[]>();
  for (const game of games) {
    const bucket = buckets.get(game.category);
    if (bucket) bucket.push(game);
    else buckets.set(game.category, [game]);
  }

  const preferred: string[] = ARCADE_CATEGORY_ORDER.filter((category) => buckets.has(category));
  const rest = [...buckets.keys()].filter((category) => !preferred.includes(category)).sort();
  const order = [...preferred, ...rest];

  const picked: ArcadeGame[] = [];
  let round = 0;
  while (picked.length < limit) {
    let added = false;
    for (const category of order) {
      if (picked.length >= limit) break;
      const bucket = buckets.get(category);
      const game = bucket?.[round];
      if (!game) continue;
      picked.push(game);
      added = true;
    }
    if (!added) break;
    round += 1;
  }
  return picked;
}

export function findArcadeGame(games: ArcadeGame[], id: string): ArcadeGame | null {
  return games.find((game) => game.id === id) ?? null;
}
