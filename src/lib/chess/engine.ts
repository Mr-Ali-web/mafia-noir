export type Color = "w" | "b";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export interface Piece {
  type: PieceType;
  color: Color;
}

export interface CastlingRights {
  wk: boolean;
  wq: boolean;
  bk: boolean;
  bq: boolean;
}

export interface ChessState {
  board: (Piece | null)[];
  turn: Color;
  castling: CastlingRights;
  ep: number | null;
  halfmove: number;
  fullmove: number;
}

export interface Move {
  from: number;
  to: number;
  promotion?: PieceType;
  castle?: "k" | "q";
  enPassant?: boolean;
  capture?: boolean;
}

export interface ChessStatus {
  over: boolean;
  winner: Color | null;
  draw: boolean;
  reason: "checkmate" | "stalemate" | "fifty" | "material" | null;
  check: boolean;
}

export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
export const FILES = "abcdefgh";
export const BOARD_RANKS = FILES.length;
export const BOARD_FILES = FILES.length;

const KNIGHT_DELTAS: Array<[number, number]> = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
];
const BISHOP_DIRS: Array<[number, number]> = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const ROOK_DIRS: Array<[number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const KING_DIRS: Array<[number, number]> = [...BISHOP_DIRS, ...ROOK_DIRS];

const PIECE_LETTER: Record<PieceType, string> = {
  p: "",
  n: "N",
  b: "B",
  r: "R",
  q: "Q",
  k: "K",
};

export function fileOf(square: number): number {
  return square % 8;
}

export function rankOf(square: number): number {
  return Math.floor(square / 8);
}

export function squareName(square: number): string {
  return `${FILES[fileOf(square)]}${8 - rankOf(square)}`;
}

export function squareIndex(name: string): number | null {
  const match = /^([a-h])([1-8])$/.exec(name.toLowerCase());
  if (!match) return null;
  const file = FILES.indexOf(match[1]);
  const rank = 8 - Number(match[2]);
  return rank * 8 + file;
}

function step(square: number, df: number, dr: number): number | null {
  const file = fileOf(square) + df;
  const rank = rankOf(square) + dr;
  if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
  return rank * 8 + file;
}

export function cloneState(state: ChessState): ChessState {
  return {
    board: state.board.slice(),
    turn: state.turn,
    castling: { ...state.castling },
    ep: state.ep,
    halfmove: state.halfmove,
    fullmove: state.fullmove,
  };
}

function opposite(color: Color): Color {
  return color === "w" ? "b" : "w";
}

export function parseFen(fen: string): ChessState {
  const parts = fen.trim().split(/\s+/);
  const rows = parts[0].split("/");
  if (rows.length !== 8) throw new Error(`Noto‘g‘ri FEN: ${fen}`);
  const board: (Piece | null)[] = Array.from({ length: 64 }, () => null);
  rows.forEach((row, rank) => {
    let file = 0;
    for (const char of row) {
      if (/\d/.test(char)) {
        file += Number(char);
        continue;
      }
      const lower = char.toLowerCase();
      if (!"pnbrqk".includes(lower)) throw new Error(`Noto‘g‘ri FEN: ${fen}`);
      board[rank * 8 + file] = {
        type: lower as PieceType,
        color: char === lower ? "b" : "w",
      };
      file += 1;
    }
  });
  const rights = parts[2] ?? "-";
  const ep = parts[3] && parts[3] !== "-" ? squareIndex(parts[3]) : null;
  return {
    board,
    turn: parts[1] === "b" ? "b" : "w",
    castling: {
      wk: rights.includes("K"),
      wq: rights.includes("Q"),
      bk: rights.includes("k"),
      bq: rights.includes("q"),
    },
    ep,
    halfmove: Number(parts[4] ?? 0) || 0,
    fullmove: Number(parts[5] ?? 1) || 1,
  };
}

export function toFen(state: ChessState): string {
  const rows: string[] = [];
  for (let rank = 0; rank < 8; rank += 1) {
    let row = "";
    let empty = 0;
    for (let file = 0; file < 8; file += 1) {
      const piece = state.board[rank * 8 + file];
      if (!piece) {
        empty += 1;
        continue;
      }
      if (empty) {
        row += String(empty);
        empty = 0;
      }
      row += piece.color === "w" ? piece.type.toUpperCase() : piece.type;
    }
    if (empty) row += String(empty);
    rows.push(row);
  }
  const rights =
    `${state.castling.wk ? "K" : ""}${state.castling.wq ? "Q" : ""}` +
    `${state.castling.bk ? "k" : ""}${state.castling.bq ? "q" : ""}` || "-";
  const ep = state.ep === null ? "-" : squareName(state.ep);
  return `${rows.join("/")} ${state.turn} ${rights} ${ep} ${state.halfmove} ${state.fullmove}`;
}

export function pieceAt(state: ChessState, square: number): Piece | null {
  return state.board[square] ?? null;
}

export function findKing(state: ChessState, color: Color): number | null {
  for (let square = 0; square < 64; square += 1) {
    const piece = state.board[square];
    if (piece && piece.type === "k" && piece.color === color) return square;
  }
  return null;
}

export function isAttacked(state: ChessState, square: number, by: Color): boolean {
  const board = state.board;

  const pawnRank = by === "w" ? 1 : -1;
  for (const df of [-1, 1]) {
    const origin = step(square, df, pawnRank);
    if (origin === null) continue;
    const piece = board[origin];
    if (piece && piece.color === by && piece.type === "p") return true;
  }

  for (const [df, dr] of KNIGHT_DELTAS) {
    const origin = step(square, df, dr);
    if (origin === null) continue;
    const piece = board[origin];
    if (piece && piece.color === by && piece.type === "n") return true;
  }

  for (const [df, dr] of KING_DIRS) {
    const origin = step(square, df, dr);
    if (origin === null) continue;
    const piece = board[origin];
    if (piece && piece.color === by && piece.type === "k") return true;
  }

  for (const [df, dr] of ROOK_DIRS) {
    let cursor: number | null = square;
    while (cursor !== null) {
      cursor = step(cursor, df, dr);
      if (cursor === null) break;
      const piece = board[cursor];
      if (!piece) continue;
      if (piece.color === by && (piece.type === "r" || piece.type === "q")) return true;
      break;
    }
  }

  for (const [df, dr] of BISHOP_DIRS) {
    let cursor: number | null = square;
    while (cursor !== null) {
      cursor = step(cursor, df, dr);
      if (cursor === null) break;
      const piece = board[cursor];
      if (!piece) continue;
      if (piece.color === by && (piece.type === "b" || piece.type === "q")) return true;
      break;
    }
  }

  return false;
}

export function inCheck(state: ChessState, color: Color = state.turn): boolean {
  const king = findKing(state, color);
  if (king === null) return false;
  return isAttacked(state, king, opposite(color));
}

const PROMOTIONS: PieceType[] = ["q", "r", "b", "n"];
const PROMOTION_RANK: Record<Color, number> = { w: 0, b: 7 };

function pushPawnMove(moves: Move[], from: number, to: number, capture: boolean, color: Color) {
  if (rankOf(to) === PROMOTION_RANK[color]) {
    for (const promotion of PROMOTIONS) {
      moves.push({ from, to, promotion, capture });
    }
    return;
  }
  moves.push({ from, to, capture });
}

function pseudoMoves(state: ChessState, color: Color): Move[] {
  const moves: Move[] = [];
  const board = state.board;
  const direction = color === "w" ? -1 : 1;
  const startRank = color === "w" ? 6 : 1;

  for (let from = 0; from < 64; from += 1) {
    const piece = board[from];
    if (!piece || piece.color !== color) continue;

    if (piece.type === "p") {
      const one = step(from, 0, direction);
      if (one !== null && !board[one]) {
        pushPawnMove(moves, from, one, false, color);
        const two = step(one, 0, direction);
        if (rankOf(from) === startRank && two !== null && !board[two]) {
          moves.push({ from, to: two, capture: false });
        }
      }
      for (const df of [-1, 1]) {
        const target = step(from, df, direction);
        if (target === null) continue;
        const victim = board[target];
        if (victim && victim.color !== color) {
          pushPawnMove(moves, from, target, true, color);
        } else if (!victim && state.ep === target) {
          moves.push({ from, to: target, enPassant: true, capture: true });
        }
      }
      continue;
    }

    if (piece.type === "n" || piece.type === "k") {
      const deltas = piece.type === "n" ? KNIGHT_DELTAS : KING_DIRS;
      for (const [df, dr] of deltas) {
        const target = step(from, df, dr);
        if (target === null) continue;
        const victim = board[target];
        if (victim && victim.color === color) continue;
        moves.push({ from, to: target, capture: Boolean(victim) });
      }
      continue;
    }

    const dirs =
      piece.type === "r" ? ROOK_DIRS : piece.type === "b" ? BISHOP_DIRS : KING_DIRS;
    for (const [df, dr] of dirs) {
      let cursor = from;
      while (true) {
        const target = step(cursor, df, dr);
        if (target === null) break;
        const victim = board[target];
        if (victim) {
          if (victim.color !== color) moves.push({ from, to: target, capture: true });
          break;
        }
        moves.push({ from, to: target, capture: false });
        cursor = target;
      }
    }
  }

  const kingSquare = color === "w" ? 60 : 4;
  const enemy = opposite(color);
  if (board[kingSquare]?.type === "k" && board[kingSquare]?.color === color) {
    const canKingside = color === "w" ? state.castling.wk : state.castling.bk;
    const canQueenside = color === "w" ? state.castling.wq : state.castling.bq;
    const rookKingside = color === "w" ? 63 : 7;
    const rookQueenside = color === "w" ? 56 : 0;
    if (
      canKingside &&
      !board[kingSquare + 1] &&
      !board[kingSquare + 2] &&
      board[rookKingside]?.type === "r" &&
      board[rookKingside]?.color === color &&
      !isAttacked(state, kingSquare, enemy) &&
      !isAttacked(state, kingSquare + 1, enemy) &&
      !isAttacked(state, kingSquare + 2, enemy)
    ) {
      moves.push({ from: kingSquare, to: kingSquare + 2, castle: "k" });
    }
    if (
      canQueenside &&
      !board[kingSquare - 1] &&
      !board[kingSquare - 2] &&
      !board[kingSquare - 3] &&
      board[rookQueenside]?.type === "r" &&
      board[rookQueenside]?.color === color &&
      !isAttacked(state, kingSquare, enemy) &&
      !isAttacked(state, kingSquare - 1, enemy) &&
      !isAttacked(state, kingSquare - 2, enemy)
    ) {
      moves.push({ from: kingSquare, to: kingSquare - 2, castle: "q" });
    }
  }

  return moves;
}

export function applyMove(state: ChessState, move: Move): ChessState {
  const next = cloneState(state);
  const board = next.board;
  const piece = board[move.from];
  if (!piece) throw new Error("Bo‘sh katakdan yurish");
  const capturedSquare =
    move.enPassant ? move.to + (piece.color === "w" ? 8 : -8) : move.to;
  const captured = board[capturedSquare];

  board[move.from] = null;
  board[move.to] = move.promotion
    ? { type: move.promotion, color: piece.color }
    : piece;
  if (move.enPassant) board[capturedSquare] = null;

  if (move.castle) {
    const rank = piece.color === "w" ? 7 : 0;
    if (move.castle === "k") {
      board[rank * 8 + 5] = board[rank * 8 + 7];
      board[rank * 8 + 7] = null;
    } else {
      board[rank * 8 + 3] = board[rank * 8 + 0];
      board[rank * 8 + 0] = null;
    }
  }

  if (piece.type === "k") {
    if (piece.color === "w") {
      next.castling.wk = false;
      next.castling.wq = false;
    } else {
      next.castling.bk = false;
      next.castling.bq = false;
    }
  }
  if (move.from === 63 || move.to === 63) next.castling.wk = false;
  if (move.from === 56 || move.to === 56) next.castling.wq = false;
  if (move.from === 7 || move.to === 7) next.castling.bk = false;
  if (move.from === 0 || move.to === 0) next.castling.bq = false;

  next.ep = null;
  if (piece.type === "p" && Math.abs(move.to - move.from) === 16) {
    next.ep = (move.from + move.to) / 2;
  }

  next.halfmove = piece.type === "p" || captured ? 0 : next.halfmove + 1;
  if (state.turn === "b") next.fullmove = state.fullmove + 1;
  next.turn = opposite(state.turn);
  return next;
}

export function legalMoves(state: ChessState, color: Color = state.turn): Move[] {
  const moves = pseudoMoves(state, color);
  return moves.filter((move) => {
    const next = applyMove(state, move);
    const king = findKing(next, color);
    if (king === null) return false;
    return !isAttacked(next, king, opposite(color));
  });
}

export function legalMovesFrom(state: ChessState, from: number): Move[] {
  return legalMoves(state).filter((move) => move.from === from);
}

export function moveToUci(move: Move): string {
  return `${squareName(move.from)}${squareName(move.to)}${move.promotion ?? ""}`;
}

export function parseUci(state: ChessState, uci: string): Move | null {
  const match = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(uci.trim().toLowerCase());
  if (!match) return null;
  const from = squareIndex(match[1]);
  const to = squareIndex(match[2]);
  if (from === null || to === null) return null;
  const promotion = (match[3] as PieceType | undefined) ?? undefined;
  return (
    legalMoves(state).find(
      (move) =>
        move.from === from &&
        move.to === to &&
        (move.promotion ?? undefined) === promotion,
    ) ?? null
  );
}

export function hasInsufficientMaterial(state: ChessState): boolean {
  const pieces = state.board.filter(Boolean) as Piece[];
  const others = pieces.filter((piece) => piece.type !== "k");
  if (others.length === 0) return true;
  if (others.length === 1 && (others[0].type === "b" || others[0].type === "n")) return true;
  return false;
}

export function chessStatus(state: ChessState): ChessStatus {
  const check = inCheck(state);
  const moves = legalMoves(state);
  if (moves.length === 0) {
    if (check) {
      return {
        over: true,
        winner: opposite(state.turn),
        draw: false,
        reason: "checkmate",
        check,
      };
    }
    return { over: true, winner: null, draw: true, reason: "stalemate", check };
  }
  if (state.halfmove >= 100) {
    return { over: true, winner: null, draw: true, reason: "fifty", check };
  }
  if (hasInsufficientMaterial(state)) {
    return { over: true, winner: null, draw: true, reason: "material", check };
  }
  return { over: false, winner: null, draw: false, reason: null, check };
}

function pieceLetter(piece: Piece): string {
  return piece.type === "p" ? "" : PIECE_LETTER[piece.type].toUpperCase();
}

export function describeMove(state: ChessState, move: Move): string {
  const piece = state.board[move.from];
  if (!piece) return moveToUci(move);
  if (move.castle) {
    const base = move.castle === "k" ? "0-0" : "0-0-0";
    const next = applyMove(state, move);
    return `${base}${inCheck(next) ? "+" : ""}`;
  }
  const target = squareName(move.to);
  const capture = move.capture ? "x" : "";
  const promotion = move.promotion ? `=${PIECE_LETTER[move.promotion].toUpperCase()}` : "";
  const next = applyMove(state, move);
  const suffix = legalMoves(next).length === 0 && inCheck(next) ? "#" : inCheck(next) ? "+" : "";
  if (piece.type === "p" && move.capture) {
    return `${FILES[fileOf(move.from)]}x${target}${promotion}${suffix}`;
  }
  return `${pieceLetter(piece)}${capture}${target}${promotion}${suffix}`;
}
