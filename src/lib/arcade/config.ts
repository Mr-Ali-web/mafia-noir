export const ARCADE_LIMIT = 20;

export const ARCADE_CACHE_TTL_MS = 60 * 60 * 1000;

export const ARCADE_FALLBACK_TTL_MS = 5 * 60 * 1000;

// format=0 is GameMonetize's JSON mode; format=json returns RSS XML on this endpoint.
export const ARCADE_FEED_URL =
  process.env.ARCADE_FEED_URL ??
  "https://gamemonetize.com/feed.php?format=0&platform=1&links=1&num=100&page=1";

export const ARCADE_FEED_SIZE = 100;

export const ARCADE_EMBED_HOSTS = ["html5.gamemonetize.co"] as const;

export const ARCADE_THUMB_HOSTS = ["img.gamemonetize.com"] as const;

export const ARCADE_CATEGORY_ORDER = [
  "Action",
  "Arcade",
  "Puzzles",
  "Racing",
  "Sports",
  "Adventure",
  "Hypercasual",
  "Multiplayer",
  "Shooting",
  ".IO",
  "Clicker",
] as const;
