import { describe, expect, it, vi } from "vitest";
import type { ArcadeGame } from "@/lib/arcade/catalog";
import { ARCADE_CACHE_TTL_MS } from "@/lib/arcade/config";
import { ARCADE_CLIENT_CACHE_KEY, readArcadeCache, writeArcadeCache } from "./arcade-cache";

function memoryStorage(): Pick<Storage, "getItem" | "setItem" | "removeItem"> {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

const games: ArcadeGame[] = [
  {
    id: "1",
    title: "One",
    category: "Action",
    description: "",
    thumb: "https://img.gamemonetize.com/a/512x384.jpg",
    src: "https://html5.gamemonetize.co/a/",
    orientation: "landscape",
  },
];

describe("arcade client cache", () => {
  it("round-trips a fresh catalog", () => {
    const storage = memoryStorage();
    writeArcadeCache(storage, games, 1_000);
    expect(readArcadeCache(storage, 1_500)?.games).toEqual(games);
  });

  it("expires entries after an hour and clears them", () => {
    const storage = memoryStorage();
    writeArcadeCache(storage, games, 1_000);
    expect(readArcadeCache(storage, 1_000 + ARCADE_CACHE_TTL_MS + 1)).toBeNull();
    expect(storage.getItem(ARCADE_CLIENT_CACHE_KEY)).toBeNull();
  });

  it("ignores corrupt or missing data", () => {
    const storage = memoryStorage();
    expect(readArcadeCache(storage)).toBeNull();
    storage.setItem(ARCADE_CLIENT_CACHE_KEY, "{not json");
    expect(readArcadeCache(storage)).toBeNull();
    storage.setItem(ARCADE_CLIENT_CACHE_KEY, JSON.stringify({ at: 1 }));
    expect(readArcadeCache(storage, 2)).toBeNull();
  });

  it("survives a storage that throws", () => {
    const broken = {
      getItem: vi.fn(() => {
        throw new Error("blocked");
      }),
      setItem: vi.fn(() => {
        throw new Error("full");
      }),
      removeItem: vi.fn(),
    };
    expect(() => writeArcadeCache(broken, games)).not.toThrow();
    expect(readArcadeCache(broken)).toBeNull();
  });

  it("is a no-op without storage", () => {
    expect(readArcadeCache(null)).toBeNull();
    expect(() => writeArcadeCache(null, games)).not.toThrow();
  });
});
