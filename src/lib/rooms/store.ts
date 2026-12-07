import { createHash, randomBytes } from "node:crypto";
import {
  addChat,
  actNight,
  addPlayer,
  advance,
  createRoom,
  GameError,
  kickPlayer,
  makeRoomCode,
  removePlayer,
  setCharacter,
  setReady,
  startGame,
  updateSettings,
  vote,
} from "@/lib/game/engine";
import type { Room, RoomSettings, ChatChannel } from "@/lib/game/types";
import type { CharacterChoice, CharacterId } from "@/lib/game/characters";
import { resolveCharacter } from "@/lib/game/characters";

const ROOM_TTL_MS = 1000 * 60 * 60 * 4;
const IDLE_TTL_MS = 1000 * 60 * 90;

interface RoomStore {
  rooms: Map<string, Room>;
}

const globalStore = globalThis as typeof globalThis & {
  __mafiaNoirStore?: RoomStore;
};

const store: RoomStore = (globalStore.__mafiaNoirStore ??= { rooms: new Map() });

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function issueToken(): { token: string; tokenHash: string } {
  const token = randomBytes(24).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}

function prune(now: number): void {
  for (const [code, room] of store.rooms) {
    const tooOld = now - room.createdAt > ROOM_TTL_MS;
    const idle = now - room.updatedAt > IDLE_TTL_MS;
    if (tooOld || idle || room.players.length === 0) {
      store.rooms.delete(code);
    }
  }
}

function allocateCode(): string {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const code = makeRoomCode();
    if (!store.rooms.has(code)) return code;
  }
  throw new GameError("Xona kodi band — qayta urin", 503, "code_busy");
}

export function findRoom(code: string, now: number): Room | null {
  prune(now);
  const room = store.rooms.get(code) ?? null;
  if (!room) return null;
  advance(room, now);
  return room;
}

export function getRoomOrThrow(code: string, now: number): Room {
  const room = findRoom(code, now);
  if (!room) throw new GameError("Xona topilmadi yoki yopilgan", 404, "room_not_found");
  return room;
}

export function createRoomSession(input: {
  name: string;
  character: CharacterChoice;
  settings?: Partial<RoomSettings>;
  telegramId: string | null;
  now: number;
  random?: () => number;
}): { room: Room; playerId: string; token: string } {
  prune(input.now);
  const { token, tokenHash } = issueToken();
  const { room, player } = createRoom({
    code: allocateCode(),
    hostName: input.name,
    character: resolveCharacter(input.character, input.random),
    tokenHash,
    telegramId: input.telegramId,
    settings: input.settings,
    now: input.now,
  });
  store.rooms.set(room.code, room);
  return { room, playerId: player.id, token };
}

export function joinRoomSession(input: {
  code: string;
  name: string;
  character: CharacterChoice;
  telegramId: string | null;
  now: number;
  random?: () => number;
}): { room: Room; playerId: string; token: string; reconnected: boolean } {
  const room = getRoomOrThrow(input.code, input.now);
  if (input.telegramId) {
    const existing = room.players.find((p) => p.telegramId === input.telegramId);
    if (existing) {
      const { token, tokenHash } = issueToken();
      existing.tokenHash = tokenHash;
      room.updatedAt = input.now;
      return { room, playerId: existing.id, token, reconnected: true };
    }
  }
  const { token, tokenHash } = issueToken();
  const player = addPlayer(room, {
    name: input.name,
    character: resolveCharacter(input.character, input.random),
    tokenHash,
    telegramId: input.telegramId,
    now: input.now,
  });
  return { room, playerId: player.id, token, reconnected: false };
}

export function resolvePlayer(room: Room, token: string | null): string | null {
  if (!token) return null;
  const tokenHash = hashToken(token);
  const player = room.players.find((p) => p.tokenHash === tokenHash);
  return player?.id ?? null;
}

export function performAction(
  room: Room,
  playerId: string,
  action:
    | { type: "ready"; ready: boolean }
    | { type: "character"; character: CharacterId }
    | { type: "start" }
    | { type: "night"; targetId: string }
    | { type: "vote"; targetId: string | "skip" }
    | { type: "chat"; text: string; channel?: ChatChannel }
    | { type: "settings"; settings: Partial<RoomSettings> }
    | { type: "kick"; playerId: string }
    | { type: "leave" },
  now: number,
): void {
  switch (action.type) {
    case "ready":
      setReady(room, playerId, action.ready, now);
      break;
    case "character":
      setCharacter(room, playerId, action.character, now);
      break;
    case "start":
      startGame(room, playerId, now);
      break;
    case "night":
      actNight(room, playerId, action.targetId, now);
      break;
    case "vote":
      vote(room, playerId, action.targetId, now);
      break;
    case "chat":
      addChat(room, playerId, action.text, now, action.channel);
      break;
    case "settings":
      updateSettings(room, playerId, action.settings, now);
      break;
    case "kick":
      kickPlayer(room, playerId, action.playerId, now);
      break;
    case "leave":
      removePlayer(room, playerId, now);
      break;
    default:
      throw new GameError("Noma’lum amal", 400, "action");
  }
  advance(room, now);
}

export interface RoomSummary {
  code: string;
  players: number;
  seats: number;
  phase: Room["phase"];
  round: number;
  hostName: string;
  hostCharacter: CharacterId;
  createdAt: number;
}

export function listRooms(now: number): RoomSummary[] {
  prune(now);
  const summaries: RoomSummary[] = [];
  for (const room of store.rooms.values()) {
    advance(room, now);
    const host = room.players.find((p) => p.id === room.hostId) ?? room.players[0];
    if (!host) continue;
    summaries.push({
      code: room.code,
      players: room.players.length,
      seats: room.settings.seats,
      phase: room.phase,
      round: room.round,
      hostName: host.name,
      hostCharacter: host.character,
      createdAt: room.createdAt,
    });
  }
  return summaries.sort((a, b) => b.createdAt - a.createdAt).slice(0, 24);
}

export function roomCount(): number {
  return store.rooms.size;
}
