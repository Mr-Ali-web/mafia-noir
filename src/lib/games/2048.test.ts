import { describe, expect, it } from "vitest";
import {
  canMove,
  emptyGrid,
  hasWon,
  move,
  slideLine,
  spawnTile,
  startGrid,
} from "@/lib/games/2048";

describe("2048 rules", () => {
  it("slides and merges each pair once", () => {
    expect(slideLine([2, 2, 4, 4])).toEqual({ line: [4, 8, 0, 0], score: 12 });
    expect(slideLine([2, 2, 2, 2])).toEqual({ line: [4, 4, 0, 0], score: 8 });
    expect(slideLine([4, 0, 4, 8])).toEqual({ line: [8, 8, 0, 0], score: 8 });
    expect(slideLine([0, 0, 2, 0])).toEqual({ line: [2, 0, 0, 0], score: 0 });
  });

  it("moves a whole board in every direction", () => {
    const grid = [2, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const left = move(grid, "left");
    expect(left.grid[0]).toBe(4);
    expect(left.score).toBe(4);
    expect(left.moved).toBe(true);

    const right = move(grid, "right");
    expect(right.grid[3]).toBe(4);

    const down = move(grid, "down");
    expect(down.grid[12]).toBe(2);
    expect(down.grid[15]).toBe(2);
    expect(down.score).toBe(0);
  });

  it("reports a move that changes nothing", () => {
    const grid = [2, 4, 8, 16, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const result = move(grid, "left");
    expect(result.moved).toBe(false);
  });

  it("knows when the board is stuck and when it is won", () => {
    const stuck = [2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2];
    expect(canMove(stuck)).toBe(false);
    expect(canMove([...stuck.slice(0, 15), 0])).toBe(true);
    expect(hasWon([...emptyGrid().slice(0, 15), 2048])).toBe(true);
    expect(hasWon(emptyGrid())).toBe(false);
  });

  it("spawns on empty cells only and seeds two tiles", () => {
    const seeded = spawnTile(emptyGrid(), () => 0.5);
    expect(seeded.filter((value) => value !== 0)).toHaveLength(1);
    expect([2, 4]).toContain(seeded.find((value) => value !== 0));

    const full = Array.from({ length: 16 }, () => 2);
    expect(spawnTile(full, () => 0)).toEqual(full);

    const start = startGrid(() => 0.42);
    expect(start.filter((value) => value !== 0)).toHaveLength(2);
  });
});
