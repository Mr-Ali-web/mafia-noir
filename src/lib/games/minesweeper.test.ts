import { describe, expect, it } from "vitest";
import {
  createBoard,
  flagsLeft,
  isWon,
  mineCounts,
  neighborIndexes,
  reveal,
  toggleFlag,
} from "@/lib/games/minesweeper";

function fixedBoard(mines: number[], size = 3) {
  const board = createBoard(size, 0);
  const mine = Array.from({ length: size * size }, (_, index) => mines.includes(index));
  return { ...board, mines: mines.length, mine };
}

describe("minesweeper rules", () => {
  it("never puts a mine on the first click", () => {
    for (let run = 0; run < 25; run += 1) {
      const board = createBoard(9, 10, 40);
      expect(board.mine[40]).toBe(false);
      expect(board.mine.filter(Boolean)).toHaveLength(10);
    }
  });

  it("counts neighbours on edges and in the middle", () => {
    expect(neighborIndexes(3, 0)).toEqual([1, 3, 4]);
    expect(neighborIndexes(3, 4)).toHaveLength(8);
    expect(neighborIndexes(3, 8)).toEqual([4, 5, 7]);
  });

  it("computes the numbers around mines", () => {
    const board = fixedBoard([0, 8]);
    const counts = mineCounts(board);
    expect(counts[0]).toBe(-1);
    expect(counts[4]).toBe(2);
    expect(counts[1]).toBe(1);
    expect(counts[6]).toBe(0);
  });

  it("floods an empty area and never opens a mine", () => {
    const board = fixedBoard([0]);
    const opened = reveal(board, 8);
    expect(opened.open[8]).toBe(true);
    expect(opened.open[4]).toBe(true);
    expect(opened.open[2]).toBe(true);
    expect(opened.open[0]).toBe(false);
  });

  it("stops the flood at a numbered cell", () => {
    const board = fixedBoard([0]);
    const opened = reveal(board, 1);
    expect(opened.open[1]).toBe(true);
    expect(opened.open[2]).toBe(false);
    expect(opened.open[4]).toBe(false);
  });

  it("explodes on a mine and reveals the field", () => {
    const board = fixedBoard([0, 8]);
    const exploded = reveal(board, 0);
    expect(exploded.exploded).toBe(true);
    expect(exploded.open[8]).toBe(true);
  });

  it("toggles flags and reports the remaining count", () => {
    const board = fixedBoard([0, 8]);
    const flagged = toggleFlag(board, 0);
    expect(flagged.flag[0]).toBe(true);
    expect(flagsLeft(flagged)).toBe(1);
    expect(toggleFlag(flagged, 0).flag[0]).toBe(false);
  });

  it("wins when every safe cell is open", () => {
    const board = fixedBoard([0, 8]);
    let next = board;
    for (const index of [1, 2, 3, 4, 5, 6, 7]) next = reveal(next, index);
    expect(isWon(next)).toBe(true);
    expect(isWon(board)).toBe(false);
  });
});
