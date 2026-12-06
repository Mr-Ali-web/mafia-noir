import { describe, expect, it } from "vitest";
import {
  availableMoves,
  bestMove,
  emptyBoard,
  isFull,
  winner,
  type Board,
  type Mark,
} from "@/lib/games/tic-tac-toe";

function board(cells: string): Board {
  return cells.split("").map((cell) => (cell === "-" ? null : (cell as Mark)));
}

describe("tic-tac-toe rules", () => {
  it("finds winners on rows, columns and diagonals", () => {
    expect(winner(board("XXX------"))?.mark).toBe("X");
    expect(winner(board("O--O--O--"))?.line).toEqual([0, 3, 6]);
    expect(winner(board("X---X---X"))?.mark).toBe("X");
    expect(winner(board("XO-XO-O--"))).toBeNull();
  });

  it("knows a full board and its free cells", () => {
    expect(isFull(board("XOXXOOOXX"))).toBe(true);
    expect(availableMoves(board("XO-------"))).toHaveLength(7);
  });

  it("takes an immediate win", () => {
    expect(bestMove(board("XX-OO----"), "X")).toBe(2);

    const late = board("OO-X-X--O");
    const winning = bestMove(late, "O");
    expect(winning).not.toBeNull();
    late[winning!] = "O";
    expect(winner(late)?.mark).toBe("O");
  });

  it("blocks an immediate loss", () => {
    expect(bestMove(board("XX-O-----"), "O")).toBe(2);
  });

  it("opens in the centre", () => {
    expect(bestMove(emptyBoard(), "X")).toBe(4);
  });

  it("never loses as X against random play", () => {
    for (let game = 0; game < 30; game += 1) {
      const current = emptyBoard();
      let turn: Mark = "X";
      for (let ply = 0; ply < 9; ply += 1) {
        const result = winner(current);
        if (result) {
          expect(result.mark).toBe("X");
          break;
        }
        const free = availableMoves(current);
        if (free.length === 0) break;
        const pick =
          turn === "X"
            ? (bestMove(current, "X") ?? free[0])
            : free[Math.floor((((game * 7 + ply * 13) % 97) / 97) * free.length)];
        current[pick] = turn;
        turn = turn === "X" ? "O" : "X";
      }
    }
  });
});
