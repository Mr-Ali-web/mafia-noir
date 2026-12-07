import { describe, expect, it } from "vitest";
import {
  applyMove,
  chessStatus,
  describeMove,
  legalMoves,
  parseFen,
  parseUci,
  squareIndex,
  START_FEN,
  toFen,
} from "@/lib/chess/engine";
import { BOT_LEVELS, chooseBotMove } from "@/lib/chess/ai";

function perft(fen: string, depth: number): number {
  const state = parseFen(fen);
  const walk = (current: typeof state, remaining: number): number => {
    if (remaining === 0) return 1;
    let total = 0;
    for (const move of legalMoves(current)) {
      total += walk(applyMove(current, move), remaining - 1);
    }
    return total;
  };
  return walk(state, depth);
}

describe("chess engine", () => {
  it("round-trips the starting FEN", () => {
    const state = parseFen(START_FEN);
    expect(toFen(state)).toBe(START_FEN);
    expect(legalMoves(state)).toHaveLength(20);
  });

  it("matches known perft counts", () => {
    expect(perft(START_FEN, 1)).toBe(20);
    expect(perft(START_FEN, 2)).toBe(400);
    expect(perft(START_FEN, 3)).toBe(8902);

    const kiwipete = "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1";
    expect(perft(kiwipete, 1)).toBe(48);
    expect(perft(kiwipete, 2)).toBe(2039);

    const endgame = "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1";
    expect(perft(endgame, 1)).toBe(14);
    expect(perft(endgame, 2)).toBe(191);
  });

  it("detects checkmate and stalemate", () => {
    const fools = parseFen(
      "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3",
    );
    const mate = chessStatus(fools);
    expect(mate.over).toBe(true);
    expect(mate.reason).toBe("checkmate");
    expect(mate.winner).toBe("b");

    const stalemate = chessStatus(parseFen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"));
    expect(stalemate.over).toBe(true);
    expect(stalemate.reason).toBe("stalemate");
    expect(stalemate.draw).toBe(true);
  });

  it("applies castling and moves the rook", () => {
    const state = parseFen("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    const move = parseUci(state, "e1g1");
    expect(move?.castle).toBe("k");
    const next = applyMove(state, move!);
    expect(next.board[squareIndex("g1")!]?.type).toBe("k");
    expect(next.board[squareIndex("f1")!]?.type).toBe("r");
    expect(next.board[squareIndex("h1")!]).toBeNull();
    expect(next.castling.wk).toBe(false);
    expect(next.castling.wq).toBe(false);
  });

  it("captures en passant and clears the pawn behind", () => {
    const state = parseFen("rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3");
    const move = parseUci(state, "e5f6");
    expect(move?.enPassant).toBe(true);
    const next = applyMove(state, move!);
    expect(next.board[squareIndex("f6")!]).toEqual({ type: "p", color: "w" });
    expect(next.board[squareIndex("f5")!]).toBeNull();
  });

  it("offers four promotion choices", () => {
    const state = parseFen("8/4P3/8/8/8/8/8/K6k w - - 0 1");
    const moves = legalMoves(state).filter((move) => move.promotion);
    expect(moves.map((move) => move.promotion).sort()).toEqual(["b", "n", "q", "r"]);
  });

  it("never leaves its own king in check", () => {
    const state = parseFen("4k3/8/8/8/8/8/4r3/4K3 w - - 0 1");
    const moves = legalMoves(state);
    const kingMoves = moves.filter((move) => move.from === squareIndex("e1"));
    expect(kingMoves.map((move) => move.to)).toContain(squareIndex("e2"));
    expect(moves.some((move) => move.to === squareIndex("d2"))).toBe(false);
    for (const move of moves) {
      const next = applyMove(state, move);
      const king = next.board.findIndex((piece) => piece?.type === "k" && piece.color === "w");
      const attacked = legalMoves({ ...next, turn: "b" }).some(
        (reply) => reply.to === king,
      );
      expect(attacked).toBe(false);
    }
  });

  it("describes moves with capture and check marks", () => {
    const state = parseFen("4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1");
    const move = parseUci(state, "e4d5");
    expect(move).not.toBeNull();
    expect(describeMove(state, move!)).toBe("exd5");
  });
});

describe("bot opponent", () => {
  const seedRandom = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  it("always answers with a legal move", () => {
    for (const level of BOT_LEVELS) {
      const state = parseFen(START_FEN);
      const move = chooseBotMove(state, level.id, {
        random: seedRandom(7),
        depth: 1,
        timeMs: 2000,
      });
      expect(move).not.toBeNull();
      expect(
        legalMoves(state).some(
          (legal) =>
            legal.from === move!.from &&
            legal.to === move!.to &&
            (legal.promotion ?? undefined) === (move!.promotion ?? undefined),
        ),
      ).toBe(true);
    }
  });

  it("takes a free queen instead of shuffling", () => {
    const state = parseFen("4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1");
    const move = chooseBotMove(state, "ustoz", { random: seedRandom(3) });
    expect(move).toEqual(expect.objectContaining({ from: squareIndex("e4"), to: squareIndex("d5") }));
  });

  it("finds mate in one at the top level", () => {
    const state = parseFen("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1");
    const move = chooseBotMove(state, "grandmagistr", {
      random: seedRandom(11),
      depth: 2,
      timeMs: 5000,
    });
    expect(move).not.toBeNull();
    const next = applyMove(state, move!);
    expect(chessStatus(next).reason).toBe("checkmate");
  });

  it("returns the same move for the same seed", () => {
    const state = parseFen("r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3");
    const first = chooseBotMove(state, "havaskor", { random: seedRandom(9) });
    const second = chooseBotMove(state, "havaskor", { random: seedRandom(9) });
    expect(first).toEqual(second);
  });

  it("has no move when the side to move is checkmated", () => {
    const state = parseFen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
    expect(legalMoves(state)).toHaveLength(0);
    expect(chooseBotMove(state, "ustoz")).toBeNull();
  });
});
