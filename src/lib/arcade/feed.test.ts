import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchArcadeFeed, getArcadeCatalog, resetArcadeCache } from "./feed";

const raw = [
  {
    id: "38821",
    title: "Shihab: World Run",
    category: "Arcade",
    url: "https://html5.gamemonetize.co/amsig1armnkgi7ls6cr5qrr86z4g5kjg/",
    thumb: "https://img.gamemonetize.com/amsig1armnkgi7ls6cr5qrr86z4g5kjg/512x384.jpg",
    width: 800,
    height: 600,
  },
  {
    id: "38822",
    title: "Brainrot Fighting",
    category: "Action",
    url: "https://html5.gamemonetize.co/yrudpav3txainq4xue1j1vsumh0x21mj/",
    thumb: "https://img.gamemonetize.com/yrudpav3txainq4xue1j1vsumh0x21mj/512x384.jpg",
    width: 1136,
    height: 640,
  },
];

const feed = [...raw, ...[3, 4, 5, 6].map((index) => ({ ...raw[index % 2], id: String(38820 + index) }))];

function feedResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

afterEach(() => {
  resetArcadeCache();
  vi.unstubAllGlobals();
});

describe("fetchArcadeFeed", () => {
  it("asks the distributor json feed for 100 games", async () => {
    let requested: URL | null = null;
    const fetcher = vi.fn(async (input: URL) => {
      requested = input;
      return feedResponse(raw);
    });
    await fetchArcadeFeed(fetcher as unknown as typeof fetch);
    const url = requested as unknown as URL;
    expect(url.origin + url.pathname).toBe("https://gamemonetize.com/feed.php");
    expect(url.searchParams.get("format")).toBe("0");
    expect(url.searchParams.get("num")).toBe("100");
    expect(url.searchParams.get("links")).toBe("1");
  });

  it("throws on an error status or a non-list payload", async () => {
    await expect(
      fetchArcadeFeed((async () => feedResponse({}, 500)) as unknown as typeof fetch),
    ).rejects.toThrow(/500/);
    await expect(
      fetchArcadeFeed((async () => feedResponse({ games: [] })) as unknown as typeof fetch),
    ).rejects.toThrow(/list/);
  });
});

describe("getArcadeCatalog", () => {
  it("serves the live feed and caches it for an hour", async () => {
    const fetcher = vi.fn(async () => feedResponse(feed));
    vi.stubGlobal("fetch", fetcher);

    const first = await getArcadeCatalog();
    expect(first.source).toBe("feed");
    expect(first.games).toHaveLength(feed.length);

    const second = await getArcadeCatalog();
    expect(second).toBe(first);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("falls back to the bundled list when the feed fails", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new Error("offline");
    });
    const result = await getArcadeCatalog();
    expect(result.source).toBe("fallback");
    expect(result.games.length).toBeGreaterThanOrEqual(20);
    expect(result.games.every((game) => game.src.startsWith("https://html5.gamemonetize.co/"))).toBe(true);
  });

  it("falls back when the feed has too few usable games", async () => {
    vi.stubGlobal("fetch", async () => feedResponse([raw[0]]));
    const result = await getArcadeCatalog();
    expect(result.source).toBe("fallback");
  });
});
