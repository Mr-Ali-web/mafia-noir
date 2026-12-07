import { createHash, randomBytes } from "node:crypto";
import {
  applyMove,
  chessStatus,
  describeMove,
  legalMoves,
  parseFen,
  START_FEN,
  toFen,
  type ChessState,
  type Color,
  type PieceType,
} from "@/lib/chess/engine";
import { chooseBotMove, getBotLevel, type BotLevel } from "@/lib/chess/ai";
import { recordChessMove } from "@/lib/server/stats";

const ROOM_TTL_MS = 1000 * 60 * 60 * 4;
const IDLE_TTL_MS = 1000 * 60 * 120;
const ONLINE_WINDOW_MS = 20_000;
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class ChessError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = "error") {
    super(message);
    this.name = "ChessError";
    this.status = status;
    this.code = code;
  }
}

export interface ChessSeat {
  id: string;
  name: string;
  color: Color;
  tokenHash: string;
  telegramId: string | null;
  joinedAt: number;
  lastSeenAt: number;
}

export interface ChessHistoryEntry {
  san: string;
  from: number;
  to: number;
  color: Color;
  at: number;
}

export interface ChessBot {
  level: BotLevel;
  color: Color;
}

export interface ChessRoom {
  code: string;
  createdAt: number;
  updatedAt: number;
  state: ChessState;
  history: ChessHistoryEntry[];
  seats: ChessSeat[];
  resignedBy: Color | null;
  rematchVotes: Color[];
  bot: ChessBot | null;
}

export interface ChessPlayerView {
  name: string;
  color: Color;
  online: boolean;
}

export interface ChessView {
  code: string;
  fen: string;
  turn: Color;
  status: {
    over: boolean;
    winner: Color | null;
    draw: boolean;
    reason: string | null;
    check: boolean;
  };
  players: ChessPlayerView[];
  you: { color: Color; name: string } | null;
  history: ChessHistoryEntry[];
  lastMove: { from: number; to: number } | null;
  rematchVotes: Color[];
  needsOpponent: boolean;
  bot: { level: BotLevel; name: string } | null;
}

interface ChessStore {
  rooms: Map<string, ChessRoom>;
}

const globalStore = globalThis as typeof globalThis & {
  __mafiaNoirChess?: ChessStore;
};

const store: ChessStore = (globalStore.__mafiaNoirChess ??= { rooms: new Map() });

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function issueToken(): { token: string; tokenHash: string } {
  const token = randomBytes(24).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}

function nextId(prefix: string, now: number): string {
  return `${prefix}_${now.toString(36)}${randomBytes(4).toString("hex")}`;
}

function makeCode(): string {
  const bytes = randomBytes(5);
  let out = "";
  for (const byte of bytes) out += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  return out;
}

function opposite(color: Color): Color {
  return color === "w" ? "b" : "w";
}

function allocateCode(): string {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const code = makeCode();
    if (!store.rooms.has(code)) return code;
  }
  throw new ChessError("Xona kodi band — qayta urin", 503, "code_busy");
}

function prune(now: number): void {
  for (const [code, room] of store.rooms) {
    const tooOld = now - room.createdAt > ROOM_TTL_MS;
    const idle = now - room.updatedAt > IDLE_TTL_MS;
    if (tooOld || idle) store.rooms.delete(code);
  }
}

export function findChessRoom(code: string, now: number): ChessRoom | null {
  prune(now);
  return store.rooms.get(code) ?? null;
}

export function getChessRoomOrThrow(code: string, now: number): ChessRoom {
  const room = findChessRoom(code, now);
  if (!room) throw new ChessError("Xona topilmadi yoki yopilgan", 404, "room_not_found");
  return room;
}

export function listOpenChessRooms(now: number): Array<{
  code: string;
  host: string;
  createdAt: number;
}> {
  prune(now);
  return [...store.rooms.values()]
    .filter((room) => room.seats.length < 2 && !room.resignedBy && !room.bot)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 8)
    .map((room) => ({
      code: room.code,
      host: room.seats[0]?.name ?? "Mehmon",
      createdAt: room.createdAt,
    }));
}

export function createChessRoom(input: {
  name: string;
  telegramId: string | null;
  now: number;
  botLevel?: BotLevel | null;
}): { room: ChessRoom; seat: ChessSeat; token: string } {
  prune(input.now);
  const { token, tokenHash } = issueToken();
  const seat: ChessSeat = {
    id: nextId("seat", input.now),
    name: input.name,
    color: "w",
    tokenHash,
    telegramId: input.telegramId,
    joinedAt: input.now,
    lastSeenAt: input.now,
  };
  const level = input.botLevel ?? null;
  const room: ChessRoom = {
    code: allocateCode(),
    createdAt: input.now,
    updatedAt: input.now,
    state: parseFen(START_FEN),
    history: [],
    seats: [seat],
    resignedBy: null,
    rematchVotes: [],
    bot: null,
  };
  if (level) attachBot(room, level, input.now);
  store.rooms.set(room.code, room);
  return { room, seat, token };
}

function botSeatName(level: BotLevel): string {
  return `Bot · ${getBotLevel(level).name}`;
}

function attachBot(room: ChessRoom, level: BotLevel, now: number): void {
  if (room.bot) return;
  const color = room.seats.length === 0 ? "b" : opposite(room.seats[0].color);
  room.seats.push({
    id: `bot_${now.toString(36)}`,
    name: botSeatName(level),
    color,
    tokenHash: "",
    telegramId: null,
    joinedAt: now,
    lastSeenAt: now,
  });
  room.bot = { level, color };
  room.updatedAt = now;
}

function playBotReply(room: ChessRoom, now: number): void {
  const bot = room.bot;
  if (!bot) return;
  if (room.resignedBy) return;
  const status = chessStatus(room.state);
  if (status.over) return;
  if (room.state.turn !== bot.color) return;
  const move = chooseBotMove(room.state, bot.level);
  if (!move) return;
  const san = describeMove(room.state, move);
  room.state = applyMove(room.state, move);
  room.history.push({
    san,
    from: move.from,
    to: move.to,
    color: bot.color,
    at: now,
  });
  recordChessMove(true);
  room.updatedAt = now;
}

export function playAgainstBot(
  room: ChessRoom,
  seat: ChessSeat,
  level: BotLevel,
  now: number,
): void {
  if (room.resignedBy) throw new ChessError("O‘yin tugagan — rematch so‘rang", 409, "finished");
  if (room.seats.length >= 2 && !room.bot) {
    throw new ChessError("Stolda raqib bor", 409, "room_full");
  }
  attachBot(room, level, now);
  seat.lastSeenAt = now;
  playBotReply(room, now);
}

export function joinChessRoom(input: {
  code: string;
  name: string;
  telegramId: string | null;
  token: string | null;
  now: number;
}): { room: ChessRoom; seat: ChessSeat; token: string; reconnected: boolean } {
  const room = getChessRoomOrThrow(input.code, input.now);

  const byToken = input.token
    ? room.seats.find((seat) => seat.tokenHash === hashToken(input.token!))
    : undefined;
  const byTelegram = input.telegramId
    ? room.seats.find((seat) => seat.telegramId === input.telegramId)
    : undefined;
  const existing = byToken ?? byTelegram;
  if (existing) {
    const fresh = issueToken();
    existing.tokenHash = fresh.tokenHash;
    existing.lastSeenAt = input.now;
    room.updatedAt = input.now;
    return { room, seat: existing, token: fresh.token, reconnected: true };
  }

  if (room.seats.length >= 2) {
    throw new ChessError("Xona to‘lgan — yangi stol och", 409, "room_full");
  }

  const color = opposite(room.seats[0].color);
  const { token, tokenHash } = issueToken();
  const seat: ChessSeat = {
    id: nextId("seat", input.now),
    name: input.name,
    color,
    tokenHash,
    telegramId: input.telegramId,
    joinedAt: input.now,
    lastSeenAt: input.now,
  };
  room.seats.push(seat);
  room.updatedAt = input.now;
  return { room, seat, token, reconnected: false };
}

export function resolveSeat(room: ChessRoom, token: string | null): ChessSeat | null {
  if (!token) return null;
  const hash = hashToken(token);
  return room.seats.find((seat) => seat.tokenHash === hash) ?? null;
}

export function touchSeat(room: ChessRoom, seat: ChessSeat, now: number): void {
  seat.lastSeenAt = now;
  if (now - room.updatedAt > 1000) room.updatedAt = now;
}

export function playChessMove(
  room: ChessRoom,
  seat: ChessSeat,
  input: { from: number; to: number; promotion?: PieceType },
  now: number,
): void {
  if (room.resignedBy) throw new ChessError("O‘yin tugagan — rematch so‘rang", 409, "finished");
  const current = chessStatus(room.state);
  if (current.over) throw new ChessError("O‘yin tugagan", 409, "finished");
  if (room.state.turn !== seat.color) throw new ChessError("Hozir sizning yurishingiz emas", 409, "turn");

  const move = legalMoves(room.state).find(
    (candidate) =>
      candidate.from === input.from &&
      candidate.to === input.to &&
      (candidate.promotion ?? undefined) === (input.promotion ?? undefined),
  );
  if (!move) throw new ChessError("Bu yurish qoidaga to‘g‘ri kelmaydi", 422, "illegal_move");

  const san = describeMove(room.state, move);
  room.state = applyMove(room.state, move);
  room.history.push({
    san,
    from: move.from,
    to: move.to,
    color: seat.color,
    at: now,
  });
  recordChessMove(false);
  room.updatedAt = now;
  seat.lastSeenAt = now;
  playBotReply(room, now);
}

export function resignChessGame(room: ChessRoom, seat: ChessSeat, now: number): void {
  if (room.resignedBy) return;
  room.resignedBy = seat.color;
  room.updatedAt = now;
  seat.lastSeenAt = now;
}

export function requestChessRematch(room: ChessRoom, seat: ChessSeat, now: number): void {
  if (!room.rematchVotes.includes(seat.color)) room.rematchVotes.push(seat.color);
  room.updatedAt = now;
  const bothSeated = room.seats.length === 2;
  const ready = bothSeated && (room.bot ? room.rematchVotes.length >= 1 : room.rematchVotes.length === 2);
  if (ready) {
    room.seats = room.seats.map((entry) => ({ ...entry, color: opposite(entry.color) }));
    if (room.bot) room.bot = { ...room.bot, color: opposite(room.bot.color) };
    room.state = parseFen(START_FEN);
    room.history = [];
    room.resignedBy = null;
    room.rematchVotes = [];
    playBotReply(room, now);
  }
}

export function buildChessView(
  room: ChessRoom,
  seat: ChessSeat | null,
  now: number,
): ChessView {
  const engineStatus = chessStatus(room.state);
  const status = room.resignedBy
    ? {
        over: true,
        winner: opposite(room.resignedBy),
        draw: false,
        reason: "resign",
        check: engineStatus.check,
      }
    : {
        over: engineStatus.over,
        winner: engineStatus.winner,
        draw: engineStatus.draw,
        reason: engineStatus.reason,
        check: engineStatus.check,
      };
  const last = room.history[room.history.length - 1] ?? null;
  return {
    code: room.code,
    fen: toFen(room.state),
    turn: room.state.turn,
    status,
    players: room.seats.map((entry) => ({
      name: entry.name,
      color: entry.color,
      online: entry.tokenHash === "" || now - entry.lastSeenAt < ONLINE_WINDOW_MS,
    })),
    you: seat ? { color: seat.color, name: seat.name } : null,
    history: room.history.slice(-60),
    lastMove: last ? { from: last.from, to: last.to } : null,
    rematchVotes: room.rematchVotes,
    needsOpponent: room.seats.length < 2 && !room.bot,
    bot: room.bot ? { level: room.bot.level, name: botSeatName(room.bot.level) } : null,
  };
}
