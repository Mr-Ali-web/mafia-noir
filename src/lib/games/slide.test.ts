import { describe, expect, it } from "vitest";
import { canMove, isSolved, shuffled, slide, solvable, solvedBoard } from "@/lib/games/slide";

function sequence(values: number[]): () => number {
  let index = 0;
  return () => {
    const value = values[index % values.length];
    index += 1;
    return value;
  };
}

describe("slide puzzle rules", () => {
  it("recognises the solved board", () => {
    expect(isSolved(solvedBoard())).toBe(true);
    expect(isSolved([2, 1, 3, 4, 5, 6, 7, 8, 0])).toBe(false);
  });

  it("only lets a tile next to the hole move", () => {
    const board = solvedBoard();
    expect(canMove(board, 7)).toBe(true);
    expect(canMove(board, 5)).toBe(true);
    expect(canMove(board, 4)).toBe(false);
    expect(slide(board, 7)).toEqual([1, 2, 3, 4, 5, 6, 7, 0, 8]);
    expect(slide(board, 4)).toBe(board);
  });

  it("moves the hole back when the same tile is pressed twice", () => {
    const board = slide(solvedBoard(), 7);
    expect(slide(board, 8)).toEqual(solvedBoard());
  });

  it("shuffles into a different, solvable position", () => {
    const board = shuffled(sequence([0.13, 0.71, 0.29, 0.88, 0.47]));
    expect(board.slice().sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(isSolved(board)).toBe(false);
    expect(solvable(board)).toBe(true);
  });
});
