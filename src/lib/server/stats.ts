import { warmState } from "@/lib/server/keep-warm";

export interface StatsSnapshot {
  startedAt: string;
  uptimeSeconds: number;
  users: {
    telegram: number;
    miniApp: number;
    anonymous: number;
    total: number;
  };
  rooms: { created: number; joined: number };
  chess: { tables: number; botTables: number; moves: number; botMoves: number };
  warm: {
    appUrlConfigured: boolean;
    selfPings: number;
    lastPingAt: string | null;
  };
}

interface StatsState {
  startedAt: number;
  telegram: Set<string>;
  miniApp: Set<string>;
  anonymous: Set<string>;
  roomsCreated: number;
  roomsJoined: number;
  chessTables: number;
  chessBotTables: number;
  chessMoves: number;
  chessBotMoves: number;
}

function shared(): StatsState {
  const holder = globalThis as typeof globalThis & { __noirStats?: StatsState };
  holder.__noirStats ??= {
    startedAt: Date.now(),
    telegram: new Set(),
    miniApp: new Set(),
    anonymous: new Set(),
    roomsCreated: 0,
    roomsJoined: 0,
    chessTables: 0,
    chessBotTables: 0,
    chessMoves: 0,
    chessBotMoves: 0,
  };
  return holder.__noirStats;
}

export function recordTelegramUser(id: string | number | null | undefined): void {
  if (id === null || id === undefined) return;
  shared().telegram.add(String(id));
}

export function recordMiniAppUser(
  telegramId: string | number | null | undefined,
  clientKey?: string | null,
): void {
  const state = shared();
  if (telegramId !== null && telegramId !== undefined && String(telegramId).length > 0) {
    state.miniApp.add(String(telegramId));
    return;
  }
  const key = clientKey ?? "unknown";
  state.anonymous.add(key);
}

export function recordRoomCreated(): void {
  shared().roomsCreated += 1;
}

export function recordRoomJoined(): void {
  shared().roomsJoined += 1;
}

export function recordChessTable(withBot: boolean): void {
  const state = shared();
  state.chessTables += 1;
  if (withBot) state.chessBotTables += 1;
}

export function recordChessMove(byBot: boolean): void {
  const state = shared();
  state.chessMoves += 1;
  if (byBot) state.chessBotMoves += 1;
}

export function statsSnapshot(): StatsSnapshot {
  const state = shared();
  const telegram = state.telegram.size;
  const miniApp = state.miniApp.size;
  const anonymous = state.anonymous.size;
  const warm = warmState();
  return {
    startedAt: new Date(state.startedAt).toISOString(),
    uptimeSeconds: Math.round((Date.now() - state.startedAt) / 1000),
    users: {
      telegram,
      miniApp,
      anonymous,
      total: telegram + miniApp + anonymous,
    },
    rooms: { created: state.roomsCreated, joined: state.roomsJoined },
    chess: {
      tables: state.chessTables,
      botTables: state.chessBotTables,
      moves: state.chessMoves,
      botMoves: state.chessBotMoves,
    },
    warm: {
      appUrlConfigured: Boolean(process.env.APP_URL),
      selfPings: warm.pings,
      lastPingAt: warm.lastAt,
    },
  };
}
