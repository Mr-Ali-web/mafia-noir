import {
  applyMove,
  chessStatus,
  legalMoves,
  type ChessState,
  type Color,
  type Move,
  type PieceType,
} from "./engine";

export type BotLevel = "boshlangich" | "havaskor" | "ustoz" | "grandmagistr";

export interface BotLevelMeta {
  id: BotLevel;
  name: string;
  blurb: string;
  depth: number;
  quiescence: boolean;
  timeMs: number;
  blunderChance: number;
}

export const BOT_LEVELS: BotLevelMeta[] = [
  {
    id: "boshlangich",
    name: "Boshlang‘ich",
    blurb: "Yangi o‘rganayotganlarga — sodda, xatolarga yo‘l qo‘yadi.",
    depth: 1,
    quiescence: false,
    timeMs: 100,
    blunderChance: 0.22,
  },
  {
    id: "havaskor",
    name: "Havaskor",
    blurb: "Ikkita yurishni ko‘radi, donalarni bepul bermaydi.",
    depth: 2,
    quiescence: false,
    timeMs: 150,
    blunderChance: 0.06,
  },
  {
    id: "ustoz",
    name: "Ustoz",
    blurb: "Taktikani hisoblaydi, kombinirovat qurbonliklarni topadi.",
    depth: 3,
    quiescence: true,
    timeMs: 350,
    blunderChance: 0,
  },
  {
    id: "grandmagistr",
    name: "Grandmagistr",
    blurb: "Magnus uslubi: chuqur hisob, qurbonliklar va oxirgi o‘yin aniqligi.",
    depth: 4,
    quiescence: true,
    timeMs: 850,
    blunderChance: 0,
  },
];

export const DEFAULT_BOT_LEVEL: BotLevel = "havaskor";

export function isBotLevel(value: unknown): value is BotLevel {
  return typeof value === "string" && BOT_LEVELS.some((level) => level.id === value);
}

export function getBotLevel(level: BotLevel): BotLevelMeta {
  return BOT_LEVELS.find((meta) => meta.id === level) ?? BOT_LEVELS[1];
}

const VALUE: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

// Tables are written from White's point of view, row 0 = rank 1.
const PAWN_TABLE = [
  0, 0, 0, 0, 0, 0, 0, 0,
  5, 10, 10, -20, -20, 10, 10, 5,
  5, -5, -10, 0, 0, -10, -5, 5,
  0, 0, 0, 20, 20, 0, 0, 0,
  5, 5, 10, 25, 25, 10, 5, 5,
  10, 10, 20, 30, 30, 20, 10, 10,
  50, 50, 50, 50, 50, 50, 50, 50,
  0, 0, 0, 0, 0, 0, 0, 0,
];

const KNIGHT_TABLE = [
  -50, -40, -30, -30, -30, -30, -40, -50,
  -40, -20, 0, 5, 5, 0, -20, -40,
  -30, 5, 10, 15, 15, 10, 5, -30,
  -30, 0, 15, 20, 20, 15, 0, -30,
  -30, 5, 15, 20, 20, 15, 5, -30,
  -30, 0, 10, 15, 15, 10, 0, -30,
  -40, -20, 0, 0, 0, 0, -20, -40,
  -50, -40, -30, -30, -30, -30, -40, -50,
];

const BISHOP_TABLE = [
  -20, -10, -10, -10, -10, -10, -10, -20,
  -10, 5, 0, 0, 0, 0, 5, -10,
  -10, 10, 10, 10, 10, 10, 10, -10,
  -10, 0, 10, 10, 10, 10, 0, -10,
  -10, 5, 5, 10, 10, 5, 5, -10,
  -10, 0, 5, 10, 10, 5, 0, -10,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -20, -10, -10, -10, -10, -10, -10, -20,
];

const ROOK_TABLE = [
  0, 0, 0, 5, 5, 0, 0, 0,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  -5, 0, 0, 0, 0, 0, 0, -5,
  5, 10, 10, 10, 10, 10, 10, 5,
  0, 0, 0, 0, 0, 0, 0, 0,
];

const QUEEN_TABLE = [
  -20, -10, -10, -5, -5, -10, -10, -20,
  -10, 0, 5, 0, 0, 0, 0, -10,
  -10, 5, 5, 5, 5, 5, 0, -10,
  0, 0, 5, 5, 5, 5, 0, -5,
  -5, 0, 5, 5, 5, 5, 0, -5,
  -10, 0, 5, 5, 5, 5, 0, -10,
  -10, 0, 0, 0, 0, 0, 0, -10,
  -20, -10, -10, -5, -5, -10, -10, -20,
];

const KING_TABLE = [
  20, 30, 10, 0, 0, 10, 30, 20,
  20, 20, 0, 0, 0, 0, 20, 20,
  -10, -20, -20, -20, -20, -20, -20, -10,
  -20, -30, -30, -40, -40, -30, -30, -20,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
  -30, -40, -40, -50, -50, -40, -40, -30,
];

const TABLES: Record<PieceType, number[]> = {
  p: PAWN_TABLE,
  n: KNIGHT_TABLE,
  b: BISHOP_TABLE,
  r: ROOK_TABLE,
  q: QUEEN_TABLE,
  k: KING_TABLE,
};

function tableIndex(square: number, color: Color): number {
  const rank = 7 - (square >> 3);
  const file = square & 7;
  return color === "w" ? rank * 8 + file : (7 - rank) * 8 + file;
}

const MATE = 100_000;

export function evaluate(state: ChessState): number {
  let score = 0;
  let whiteBishops = 0;
  let blackBishops = 0;
  for (let square = 0; square < 64; square += 1) {
    const piece = state.board[square];
    if (!piece) continue;
    const value = VALUE[piece.type] + TABLES[piece.type][tableIndex(square, piece.color)];
    score += piece.color === "w" ? value : -value;
    if (piece.type === "b") {
      if (piece.color === "w") whiteBishops += 1;
      else blackBishops += 1;
    }
  }
  if (whiteBishops >= 2) score += 15;
  if (blackBishops >= 2) score -= 15;
  return state.turn === "w" ? score : -score;
}

function captureValue(state: ChessState, move: Move): number {
  let score = 0;
  const victim = state.board[move.to];
  if (victim) score += VALUE[victim.type] * 10;
  if (move.enPassant) score += VALUE.p * 10;
  const attacker = state.board[move.from];
  if (attacker) score -= VALUE[attacker.type];
  if (move.promotion) score += VALUE[move.promotion];
  return score;
}

function orderMoves(state: ChessState, moves: Move[]): Move[] {
  return moves
    .map((move) => ({ move, score: captureValue(state, move) }))
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.move);
}

interface SearchContext {
  deadline: number;
  level: BotLevelMeta;
  nodes: number;
}

class SearchTimeout extends Error {}

function checkTime(context: SearchContext): void {
  context.nodes += 1;
  if ((context.nodes & 511) === 0 && Date.now() > context.deadline) {
    throw new SearchTimeout();
  }
}

function quiescence(
  state: ChessState,
  alpha: number,
  beta: number,
  context: SearchContext,
  ply: number,
): number {
  checkTime(context);
  const standing = legalMoves(state);
  if (standing.length === 0) {
    const status = chessStatus(state);
    return status.reason === "checkmate" ? -MATE + ply : 0;
  }
  const standPat = evaluate(state);
  if (standPat >= beta) return beta;
  if (standPat > alpha) alpha = standPat;
  if (ply > 8) return alpha;
  const captures = standing.filter(
    (move) => move.capture || move.promotion || move.enPassant,
  );
  for (const move of orderMoves(state, captures)) {
    const score = -quiescence(applyMove(state, move), -beta, -alpha, context, ply + 1);
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(
  state: ChessState,
  depth: number,
  alpha: number,
  beta: number,
  context: SearchContext,
  ply: number,
): number {
  checkTime(context);
  if (depth <= 0) {
    if (context.level.quiescence) return quiescence(state, alpha, beta, context, ply);
    const leafMoves = legalMoves(state);
    if (leafMoves.length === 0) {
      return chessStatus(state).reason === "checkmate" ? -MATE + ply : 0;
    }
    return evaluate(state);
  }
  const available = legalMoves(state);
  if (available.length === 0) {
    return chessStatus(state).reason === "checkmate" ? -MATE + ply : 0;
  }
  const moves = orderMoves(state, available);
  let best = -Infinity;
  for (const move of moves) {
    const score = -negamax(applyMove(state, move), depth - 1, -beta, -alpha, context, ply + 1);
    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }
  return best;
}

export interface BotMoveOptions {
  random?: () => number;
  /** Overrides the level's depth cap (used by tests and the UI). */
  depth?: number;
  /** Overrides the level's time budget. */
  timeMs?: number;
}

export function chooseBotMove(
  state: ChessState,
  levelId: BotLevel = DEFAULT_BOT_LEVEL,
  options: BotMoveOptions = {},
): Move | null {
  const level = getBotLevel(levelId);
  const random = options.random ?? Math.random;
  const moves = legalMoves(state);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  if (level.blunderChance > 0 && random() < level.blunderChance) {
    const index = Math.min(moves.length - 1, Math.floor(random() * moves.length));
    return moves[index];
  }

  const maxDepth = options.depth ?? level.depth;
  const context: SearchContext = {
    deadline: Date.now() + (options.timeMs ?? level.timeMs),
    level,
    nodes: 0,
  };
  const scored = orderMoves(state, moves).map((move) => ({
    move,
    score: -Infinity,
  }));
  let lastComplete = scored.map((entry) => entry.move);

  try {
    for (let depth = 1; depth <= maxDepth; depth += 1) {
      const round = scored.map((entry) => ({
        move: entry.move,
        score: -negamax(applyMove(state, entry.move), depth - 1, -MATE, MATE, context, 1),
      }));
      round.sort((a, b) => b.score - a.score);
      scored.splice(0, scored.length, ...round);
      lastComplete = round.map((entry) => entry.move);
      if (Math.abs(round[0].score) >= MATE - 100) break;
    }
  } catch (error) {
    if (!(error instanceof SearchTimeout)) throw error;
  }

  const best = scored[0]?.score ?? 0;
  const tolerance = level.blunderChance > 0 ? 60 : 0;
  const nearBest = scored.filter((entry) => entry.score >= best - tolerance);
  if (nearBest.length > 1) {
    const index = Math.min(nearBest.length - 1, Math.floor(random() * nearBest.length));
    return nearBest[index].move;
  }
  return scored[0]?.move ?? lastComplete[0] ?? moves[0];
}

export function botColorFor(humanColor: Color): Color {
  return humanColor === "w" ? "b" : "w";
}
