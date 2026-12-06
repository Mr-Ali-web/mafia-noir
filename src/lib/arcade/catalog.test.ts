import { describe, expect, it } from "vitest";
import {
  buildArcadeCatalog,
  findArcadeGame,
  normalizeArcadeGame,
  selectBalanced,
  thumbnailUnavailable,
  type ArcadeGame,
} from "./catalog";

const validRaw = {
  id: "38821",
  title: "Shihab: World Run",
  category: "Arcade",
  description: "Run as far as you can.",
  url: "https://html5.gamemonetize.co/amsig1armnkgi7ls6cr5qrr86z4g5kjg/",
  thumb: "https://img.gamemonetize.com/amsig1armnkgi7ls6cr5qrr86z4g5kjg/512x384.jpg",
  width: 800,
  height: 600,
};

function game(id: string, category: string): ArcadeGame {
  return {
    id,
    title: `Game ${id}`,
    category,
    description: "",
    thumb: validRaw.thumb,
    src: validRaw.url,
    orientation: "landscape",
  };
}

describe("normalizeArcadeGame", () => {
  it("keeps a well-formed distributor game", () => {
    const game = normalizeArcadeGame(validRaw);
    expect(game).not.toBeNull();
    expect(game?.id).toBe("38821");
    expect(game?.title).toBe("Shihab: World Run");
    expect(game?.orientation).toBe("landscape");
    expect(game?.src).toBe(validRaw.url);
  });

  it("derives orientation from the game frame", () => {
    expect(normalizeArcadeGame({ ...validRaw, width: 640, height: 1136 })?.orientation).toBe("portrait");
    expect(normalizeArcadeGame({ ...validRaw, width: 700, height: 700 })?.orientation).toBe("square");
    expect(normalizeArcadeGame({ ...validRaw, width: undefined, height: undefined })?.orientation).toBe("landscape");
  });

  it("rejects non-numeric ids, empty titles and non-https urls", () => {
    expect(normalizeArcadeGame({ ...validRaw, id: "../../etc/passwd" })).toBeNull();
    expect(normalizeArcadeGame({ ...validRaw, title: "   " })).toBeNull();
    expect(normalizeArcadeGame({ ...validRaw, url: "http://html5.gamemonetize.co/abc/" })).toBeNull();
  });

  it("rejects embeds and thumbnails from unapproved hosts", () => {
    expect(normalizeArcadeGame({ ...validRaw, url: "https://evil.example.com/abc/" })).toBeNull();
    expect(normalizeArcadeGame({ ...validRaw, thumb: "https://evil.example.com/x.jpg" })).toBeNull();
    expect(
      normalizeArcadeGame({ ...validRaw, url: "https://html5.gamemonetize.co.evil.example/abc/" }),
    ).toBeNull();
  });

  it("strips credentials and fragments from the embed url", () => {
    const game = normalizeArcadeGame({
      ...validRaw,
      url: "https://user:pass@html5.gamemonetize.co/abc/#frag",
    });
    expect(game?.src).toBe("https://html5.gamemonetize.co/abc/");
  });

  it("defaults a missing category and truncates long text", () => {
    const game = normalizeArcadeGame({ ...validRaw, category: undefined, description: "x".repeat(400) });
    expect(game?.category).toBe("Arcade");
    expect(game?.description.length).toBe(160);
  });
});

describe("buildArcadeCatalog", () => {
  it("drops invalid and duplicate entries and honours the limit", () => {
    const raw = [
      validRaw,
      { ...validRaw },
      { ...validRaw, id: "1", url: "https://evil.example.com/" },
      { ...validRaw, id: "2", title: "Second", category: "Action" },
      { ...validRaw, id: "3", title: "Third", category: "Puzzles" },
    ];
    const games = buildArcadeCatalog(raw, 2);
    expect(games).toHaveLength(2);
    expect(new Set(games.map((entry) => entry.id)).size).toBe(2);
  });

  it("returns an empty list when nothing is playable", () => {
    expect(buildArcadeCatalog([], 20)).toEqual([]);
  });
});

describe("selectBalanced", () => {
  it("round-robins across preferred categories before repeating one", () => {
    const pool = [
      game("1", "Action"),
      game("2", "Action"),
      game("3", "Puzzles"),
      game("4", "Racing"),
      game("5", "Action"),
    ];
    const picked = selectBalanced(pool, 4);
    expect(picked.map((entry) => entry.id)).toEqual(["1", "3", "4", "2"]);
  });

  it("keeps every game when the pool fits the limit", () => {
    const pool = [game("1", "Action"), game("2", "Puzzles")];
    expect(selectBalanced(pool, 20)).toHaveLength(2);
  });

  it("still fills the limit when preferred categories run out", () => {
    const pool = Array.from({ length: 30 }, (_, index) => game(String(index + 1), "Clicker"));
    expect(selectBalanced(pool, 20)).toHaveLength(20);
  });
});

describe("findArcadeGame", () => {
  it("finds by id and returns null otherwise", () => {
    const games = [game("9", "Action")];
    expect(findArcadeGame(games, "9")?.id).toBe("9");
    expect(findArcadeGame(games, "10")).toBeNull();
  });
});

describe("thumbnailUnavailable", () => {
  it("flags a finished image that decoded to zero width", () => {
    expect(thumbnailUnavailable({ complete: true, naturalWidth: 0 })).toBe(true);
  });

  it("keeps a loaded image with real dimensions", () => {
    expect(thumbnailUnavailable({ complete: true, naturalWidth: 384 })).toBe(false);
  });

  it("does not flag an image that is still loading", () => {
    expect(thumbnailUnavailable({ complete: false, naturalWidth: 0 })).toBe(false);
  });
});
