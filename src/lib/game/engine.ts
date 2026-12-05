import { getCharacter, isCharacterId, type CharacterId } from "./characters";
import { roleDistribution, roleName, teamOf } from "./roles";
import type {
  ChatChannel,
  ChatMessage,
  LogEntry,
  LogKind,
  NightState,
  Phase,
  Player,
  Room,
  RoomSettings,
  Team,
} from "./types";

export const MIN_PLAYERS = 5;
export const MAX_PLAYERS = 10;
export const DEFAULT_SETTINGS: RoomSettings = {
  seats: 8,
  nightSeconds: 60,
  daySeconds: 120,
  voteSeconds: 45,
};
export const DAWN_SECONDS = 8;
export const VERDICT_SECONDS = 9;
export const CHAT_LIMIT = 280;
export const CHAT_COOLDOWN_MS = 1200;
const MAX_CHAT_MESSAGES = 120;
const MAX_LOG_ENTRIES = 60;
const CAFE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

let idCounter = 0;

function nextId(prefix: string): string {
  idCounter += 1;
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${stamp}${rand}${idCounter.toString(36)}`;
}

export function makeRoomCode(random: () => number = Math.random): string {
  let out = "";
  for (let i = 0; i < 5; i += 1) {
    out += CAFE_ALPHABET[Math.floor(random() * CAFE_ALPHABET.length)];
  }
  return out;
}

export function normalizeRoomCode(input: string): string {
  return input.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

export class GameError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status = 400, code = "invalid") {
    super(message);
    this.name = "GameError";
    this.status = status;
    this.code = code;
  }
}

export function normalizeName(raw: string): string {
  const name = raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  if (name.length < 2) throw new GameError("Ism kamida 2 belgidan iborat bo‘lsin", 400, "name_short");
  if (name.length > 20) throw new GameError("Ism 20 belgidan oshmasin", 400, "name_long");
  return name;
}

export function sanitizeChatText(raw: string): string {
  const text = raw
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
  if (!text) throw new GameError("Xabar bo‘sh bo‘lmasin", 400, "chat_empty");
  if (text.length > CHAT_LIMIT) {
    throw new GameError(`Xabar ${CHAT_LIMIT} belgidan oshmasin`, 400, "chat_long");
  }
  return text;
}

export function clampSettings(input: Partial<RoomSettings> | undefined): RoomSettings {
  const seatsRaw = Number(input?.seats ?? DEFAULT_SETTINGS.seats);
  const nightRaw = Number(input?.nightSeconds ?? DEFAULT_SETTINGS.nightSeconds);
  const dayRaw = Number(input?.daySeconds ?? DEFAULT_SETTINGS.daySeconds);
  const voteRaw = Number(input?.voteSeconds ?? DEFAULT_SETTINGS.voteSeconds);
  return {
    seats: clamp(Number.isFinite(seatsRaw) ? Math.round(seatsRaw) : DEFAULT_SETTINGS.seats, MIN_PLAYERS, MAX_PLAYERS),
    nightSeconds: clamp(Number.isFinite(nightRaw) ? Math.round(nightRaw) : 60, 40, 120),
    daySeconds: clamp(Number.isFinite(dayRaw) ? Math.round(dayRaw) : 120, 45, 240),
    voteSeconds: clamp(Number.isFinite(voteRaw) ? Math.round(voteRaw) : 45, 20, 120),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function emptyNight(): NightState {
  return {
    killTarget: null,
    killBy: null,
    protectTarget: null,
    protectBy: null,
    checkTarget: null,
    checkBy: null,
  };
}

function log(room: Room, kind: LogKind, text: string, at: number): void {
  const entry: LogEntry = { id: nextId("log"), at, kind, text };
  room.log.push(entry);
  if (room.log.length > MAX_LOG_ENTRIES) room.log.splice(0, room.log.length - MAX_LOG_ENTRIES);
}

function makePlayer(input: {
  name: string;
  character: CharacterId;
  tokenHash: string;
  telegramId: string | null;
  isHost: boolean;
  now: number;
}): Player {
  return {
    id: nextId("p"),
    name: input.name,
    character: input.character,
    role: "civilian",
    team: "town",
    isHost: input.isHost,
    alive: true,
    ready: input.isHost,
    joinedAt: input.now,
    tokenHash: input.tokenHash,
    telegramId: input.telegramId,
    investigations: [],
    lastChatAt: 0,
  };
}

export function createRoom(input: {
  code: string;
  hostName: string;
  character: CharacterId;
  tokenHash: string;
  telegramId: string | null;
  settings?: Partial<RoomSettings>;
  now: number;
}): { room: Room; player: Player } {
  const name = normalizeName(input.hostName);
  const character = isCharacterId(input.character) ? input.character : "don";
  const host = makePlayer({
    name,
    character,
    tokenHash: input.tokenHash,
    telegramId: input.telegramId,
    isHost: true,
    now: input.now,
  });
  const settings = clampSettings(input.settings);
  const room: Room = {
    code: input.code,
    hostId: host.id,
    createdAt: input.now,
    updatedAt: input.now,
    phase: "lobby",
    phaseEndsAt: null,
    round: 0,
    settings,
    players: [host],
    winner: null,
    night: emptyNight(),
    votes: {},
    chat: [],
    log: [],
    lastNightResult: null,
    lastVoteResult: null,
  };
  log(room, "system", `${host.name} xonani ochdi`, input.now);
  return { room, player: host };
}

export function findPlayer(room: Room, playerId: string | null | undefined): Player | null {
  if (!playerId) return null;
  return room.players.find((p) => p.id === playerId) ?? null;
}

export function addPlayer(
  room: Room,
  input: {
    name: string;
    character: CharacterId;
    tokenHash: string;
    telegramId: string | null;
    now: number;
  },
): Player {
  if (room.phase !== "lobby") {
    throw new GameError("O‘yin boshlangan — bu xonaga endi kirib bo‘lmaydi", 409, "game_started");
  }
  if (room.players.length >= room.settings.seats) {
    throw new GameError("Xonada bo‘sh joy qolmadi", 409, "room_full");
  }
  const name = normalizeName(input.name);
  const taken = room.players.some((p) => p.name.toLocaleLowerCase() === name.toLocaleLowerCase());
  if (taken) throw new GameError("Bu ism allaqachon band — boshqasini tanla", 409, "name_taken");
  const character = isCharacterId(input.character) ? input.character : "diva";
  const player = makePlayer({
    name,
    character,
    tokenHash: input.tokenHash,
    telegramId: input.telegramId,
    isHost: false,
    now: input.now,
  });
  room.players.push(player);
  room.updatedAt = input.now;
  log(room, "system", `${player.name} xonaga kirdi`, input.now);
  return player;
}

export function setReady(room: Room, playerId: string, ready: boolean, now: number): void {
  const player = requirePlayer(room, playerId);
  if (room.phase !== "lobby") throw new GameError("Tayyorlik faqat qabulxonada o‘zgaradi", 409);
  player.ready = Boolean(ready);
  room.updatedAt = now;
}

export function setCharacter(room: Room, playerId: string, character: CharacterId, now: number): void {
  const player = requirePlayer(room, playerId);
  if (!isCharacterId(character)) throw new GameError("Noma’lum personaj", 400, "character");
  if (room.phase !== "lobby") throw new GameError("Personaj faqat qabulxonada almashtiriladi", 409);
  player.character = character;
  room.updatedAt = now;
}

export function updateSettings(room: Room, hostId: string, settings: Partial<RoomSettings>, now: number): void {
  requireHost(room, hostId);
  if (room.phase !== "lobby") throw new GameError("Sozlamalar faqat qabulxonada o‘zgaradi", 409);
  const next = clampSettings({ ...room.settings, ...settings });
  next.seats = Math.max(next.seats, room.players.length);
  room.settings = next;
  room.updatedAt = now;
}

export function kickPlayer(room: Room, hostId: string, targetId: string, now: number): void {
  requireHost(room, hostId);
  if (room.phase !== "lobby") throw new GameError("O‘yin paytida chiqarib bo‘lmaydi", 409);
  if (targetId === hostId) throw new GameError("O‘zingni chiqara olmaysan", 400);
  const target = findPlayer(room, targetId);
  if (!target) throw new GameError("O‘yinchi topilmadi", 404);
  room.players = room.players.filter((p) => p.id !== targetId);
  room.updatedAt = now;
  log(room, "system", `${target.name} xonadan chiqarildi`, now);
}

export function removePlayer(room: Room, playerId: string, now: number): void {
  const player = requirePlayer(room, playerId);
  const wasHost = player.isHost;
  room.updatedAt = now;
  if (room.phase === "lobby") {
    room.players = room.players.filter((p) => p.id !== playerId);
    log(room, "system", `${player.name} xonadan chiqdi`, now);
  } else {
    player.alive = false;
    delete room.votes[playerId];
    log(room, "system", `${player.name} o‘yinni tark etdi`, now);
    checkWin(room, now);
  }
  if (wasHost && room.players.length > 0) {
    const nextHost = [...room.players].sort((a, b) => a.joinedAt - b.joinedAt)[0];
    nextHost.isHost = true;
    nextHost.ready = true;
    room.hostId = nextHost.id;
    log(room, "system", `Xona egasi endi — ${nextHost.name}`, now);
  }
}

export function startGame(room: Room, playerId: string, now: number, random: () => number = Math.random): void {
  requireHost(room, playerId);
  if (room.phase !== "lobby") throw new GameError("O‘yin allaqachon boshlangan", 409);
  if (room.players.length < MIN_PLAYERS) {
    throw new GameError(`Boshlash uchun kamida ${MIN_PLAYERS} o‘yinchi kerak`, 409, "not_enough");
  }
  if (room.players.some((p) => !p.ready)) {
    throw new GameError("Hamma tayyor bo‘lishi kerak", 409, "not_ready");
  }
  const roles = shuffle(roleDistribution(room.players.length), random);
  const ordered = shuffle(room.players, random);
  ordered.forEach((player, index) => {
    player.role = roles[index];
    player.team = teamOf(roles[index]);
    player.alive = true;
    player.investigations = [];
  });
  room.phase = "night";
  room.round = 1;
  room.winner = null;
  room.night = emptyNight();
  room.votes = {};
  room.lastNightResult = null;
  room.lastVoteResult = null;
  room.phaseEndsAt = now + room.settings.nightSeconds * 1000;
  room.updatedAt = now;
  log(room, "phase", `1-kecha boshlandi. Shahar uxlaydi — mafiya uyg‘oq.`, now);
}

function requirePlayer(room: Room, playerId: string): Player {
  const player = findPlayer(room, playerId);
  if (!player) throw new GameError("O‘yinchi xonada topilmadi", 403, "not_in_room");
  return player;
}

function requireHost(room: Room, playerId: string): Player {
  const player = requirePlayer(room, playerId);
  if (player.id !== room.hostId) throw new GameError("Bu amal faqat xona egasi uchun", 403, "not_host");
  return player;
}

export function alivePlayers(room: Room): Player[] {
  return room.players.filter((p) => p.alive);
}

export function mafiaKiller(room: Room): Player | null {
  let killer: Player | null = null;
  for (const player of room.players) {
    if (!player.alive || player.team !== "mafia") continue;
    if (!killer) {
      killer = player;
      continue;
    }
    if (killer.role === "don") continue;
    if (player.role === "don" || player.joinedAt < killer.joinedAt) killer = player;
  }
  return killer;
}

export function nightActors(room: Room): Player[] {
  const actors: Player[] = [];
  const killer = mafiaKiller(room);
  if (killer) actors.push(killer);
  for (const player of alivePlayers(room)) {
    if (player.role === "doctor" || player.role === "commissar") actors.push(player);
  }
  return actors;
}

function hasNightActed(room: Room, player: Player): boolean {
  if (player.team === "mafia") return Boolean(room.night.killBy);
  if (player.role === "doctor") return Boolean(room.night.protectBy);
  if (player.role === "commissar") return Boolean(room.night.checkBy);
  return true;
}

export function actNight(room: Room, playerId: string, targetId: string, now: number): void {
  if (room.phase !== "night") throw new GameError("Hozir kecha emas", 409, "phase");
  const player = requirePlayer(room, playerId);
  if (!player.alive) throw new GameError("O‘lgan o‘yinchi harakat qilmaydi", 403, "dead");
  const target = findPlayer(room, targetId);
  if (!target || !target.alive) throw new GameError("Nishon tirik emas", 400, "target");
  if (target.id === player.id) throw new GameError("O‘zingni nishonga olmaysan", 400, "self_target");

  if (player.team === "mafia") {
    const killer = mafiaKiller(room);
    if (!killer || killer.id !== player.id) {
      throw new GameError("Bu kecha Don nishonni tanlaydi", 403, "not_killer");
    }
    room.night.killTarget = target.id;
    room.night.killBy = player.id;
  } else if (player.role === "doctor") {
    room.night.protectTarget = target.id;
    room.night.protectBy = player.id;
  } else if (player.role === "commissar") {
    room.night.checkTarget = target.id;
    room.night.checkBy = player.id;
  } else {
    throw new GameError("Sening rolingda tungi harakat yo‘q", 403, "no_action");
  }
  room.updatedAt = now;

  const pending = nightActors(room).some((actor) => !hasNightActed(room, actor));
  if (!pending) {
    room.phaseEndsAt = now;
    advance(room, now);
  }
}

export function vote(room: Room, playerId: string, targetId: string | "skip", now: number): void {
  if (room.phase !== "vote") throw new GameError("Hozir ovoz berish vaqti emas", 409, "phase");
  const player = requirePlayer(room, playerId);
  if (!player.alive) throw new GameError("O‘lgan o‘yinchi ovoz bermaydi", 403, "dead");
  if (targetId !== "skip") {
    const target = findPlayer(room, targetId);
    if (!target || !target.alive) throw new GameError("Bu o‘yinchi ovoz olishga loyiq emas", 400, "target");
    if (target.id === player.id) throw new GameError("O‘zingga ovoz bera olmaysan", 400, "self_vote");
  }
  room.votes[playerId] = targetId;
  room.updatedAt = now;
  const everyone = alivePlayers(room).every((p) => room.votes[p.id] !== undefined);
  if (everyone) {
    room.phaseEndsAt = now;
    advance(room, now);
  }
}

export function addChat(
  room: Room,
  playerId: string,
  rawText: string,
  now: number,
  requestedChannel?: ChatChannel,
): ChatMessage {
  const player = requirePlayer(room, playerId);
  if (!player.alive) throw new GameError("Kuzatuvchilar yozmaydi", 403, "dead_chat");
  const text = sanitizeChatText(rawText);
  const isMafia = player.team === "mafia";
  const night = room.phase === "night";
  if (night && !isMafia) {
    throw new GameError("Kechasi shahar jim turadi — faqat mafiya yozadi", 403, "night_chat");
  }
  const channel: ChatChannel = night && isMafia ? "mafia" : "town";
  if (requestedChannel === "mafia" && (!isMafia || !night)) {
    throw new GameError("Bu kanal hozir yopiq", 403, "channel");
  }
  if (room.phase === "finished") throw new GameError("O‘yin tugagan", 409, "finished");
  if (now - player.lastChatAt < CHAT_COOLDOWN_MS) {
    throw new GameError("Biroz sekinroq — 1 soniyadan keyin yoz", 429, "slow_down");
  }
  const message: ChatMessage = {
    id: nextId("msg"),
    at: now,
    playerId: player.id,
    name: player.name,
    character: player.character,
    channel,
    text,
  };
  player.lastChatAt = now;
  room.chat.push(message);
  if (room.chat.length > MAX_CHAT_MESSAGES) room.chat.splice(0, room.chat.length - MAX_CHAT_MESSAGES);
  room.updatedAt = now;
  return message;
}

function resolveNight(room: Room, now: number): void {
  const { killTarget } = room.night;
  const protectedId = room.night.protectTarget;
  const saved = Boolean(killTarget && protectedId === killTarget);
  let killedId: string | null = null;

  if (killTarget && !saved) {
    const victim = findPlayer(room, killTarget);
    if (victim && victim.alive) {
      victim.alive = false;
      killedId = victim.id;
      log(room, "death", `${victim.name} tongni ko‘rmadi. Uning roli — ${roleName(victim.role)}.`, now);
    }
  } else if (saved) {
    const target = findPlayer(room, killTarget);
    if (target) {
      log(room, "system", `Doktor ${target.name}ni o‘limdan qaytardi. Bu kecha qurbon bo‘lmadi.`, now);
    }
  } else {
    log(room, "system", "Bu kecha hech kim nishonga olinmadi.", now);
  }

  if (room.night.checkBy && room.night.checkTarget) {
    const commissar = findPlayer(room, room.night.checkBy);
    const target = findPlayer(room, room.night.checkTarget);
    if (commissar && target) {
      commissar.investigations.push({
        round: room.round,
        targetId: target.id,
        team: target.team,
      });
      if (commissar.investigations.length > 8) commissar.investigations.shift();
    }
  }

  room.lastNightResult = { killedId, saved };
  room.night = emptyNight();

  if (!checkWin(room, now)) {
    room.phase = "dawn";
    room.phaseEndsAt = now + DAWN_SECONDS * 1000;
  }
  room.updatedAt = now;
}

function resolveVote(room: Room, now: number): void {
  const tally: Record<string, number> = {};
  for (const player of alivePlayers(room)) {
    const choice = room.votes[player.id];
    if (!choice || choice === "skip") continue;
    tally[choice] = (tally[choice] ?? 0) + 1;
  }
  const entries = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  const top = entries[0];
  const tie = entries.length > 1 && entries[1][1] === top?.[1];
  let eliminatedId: string | null = null;

  if (top && !tie) {
    const victim = findPlayer(room, top[0]);
    if (victim && victim.alive) {
      victim.alive = false;
      eliminatedId = victim.id;
      log(
        room,
        "vote",
        `Shahar ${victim.name}ni chiqardi (${top[1]} ovoz). Rol — ${roleName(victim.role)}.`,
        now,
      );
    }
  } else if (tie) {
    log(room, "vote", "Ovozlar teng bo‘ldi — bu kun hech kim chiqmaydi.", now);
  } else {
    log(room, "vote", "Shahar hech kimga ko‘pchilik ovoz bermadi.", now);
  }

  room.lastVoteResult = { eliminatedId, tie, tally };
  room.votes = {};

  if (!checkWin(room, now)) {
    room.phase = "verdict";
    room.phaseEndsAt = now + VERDICT_SECONDS * 1000;
  }
  room.updatedAt = now;
}

function checkWin(room: Room, now: number): boolean {
  if (room.phase === "finished") return true;
  const mafia = alivePlayers(room).filter((p) => p.team === "mafia").length;
  const town = alivePlayers(room).length - mafia;
  let winner: Team | null = null;
  if (mafia === 0) winner = "town";
  else if (mafia >= town) winner = "mafia";
  if (winner) {
    finish(room, winner, now);
    return true;
  }
  return false;
}

function finish(room: Room, winner: Team, now: number): void {
  room.winner = winner;
  room.phase = "finished";
  room.phaseEndsAt = null;
  room.updatedAt = now;
  log(
    room,
    "system",
    winner === "mafia" ? "Mafiya shaharni egalladi." : "Shahar mafiyani tor-mor qildi.",
    now,
  );
}

export function advance(room: Room, now: number): void {
  let guard = 0;
  while (guard < 16) {
    const phase: Phase = room.phase;
    if (phase === "lobby" || phase === "finished") return;
    if (room.phaseEndsAt === null || now < room.phaseEndsAt) return;
    guard += 1;
    if (phase === "night") resolveNight(room, now);
    else if (phase === "dawn") {
      room.phase = "day";
      room.phaseEndsAt = now + room.settings.daySeconds * 1000;
      room.updatedAt = now;
      log(room, "phase", `${room.round}-kun: muhokama boshlandi.`, now);
    } else if (phase === "day") {
      room.phase = "vote";
      room.phaseEndsAt = now + room.settings.voteSeconds * 1000;
      room.updatedAt = now;
      log(room, "phase", "Ovoz berish ochildi. Kim shahar uchun xavfli?", now);
    } else if (phase === "vote") resolveVote(room, now);
    else if (phase === "verdict") {
      room.phase = "night";
      room.round += 1;
      room.phaseEndsAt = now + room.settings.nightSeconds * 1000;
      room.night = emptyNight();
      room.votes = {};
      room.updatedAt = now;
      log(room, "phase", `${room.round}-kecha boshlandi. Chiroqlar o‘chadi.`, now);
    } else {
      break;
    }
  }
}

export function remainingMs(room: Room, now: number): number {
  if (!room.phaseEndsAt) return 0;
  return Math.max(0, room.phaseEndsAt - now);
}

export function isCharacterAvailable(id: unknown): id is CharacterId {
  return isCharacterId(id);
}

export function characterLabel(id: CharacterId): string {
  return getCharacter(id).name;
}
