import type { ChessView } from "@/lib/chess/rooms";
import type { BotLevel } from "@/lib/chess/ai";
import { ApiError } from "@/lib/client/api";

export interface ChessCredentials {
  code: string;
  playerId: string;
  token: string;
}

const KEY_PREFIX = "mafia-noir:chess:";

export function saveChessSession(credentials: ChessCredentials): void {
  try {
    localStorage.setItem(KEY_PREFIX + credentials.code, JSON.stringify(credentials));
  } catch {
    /* private mode — session stays in memory for this page only */
  }
}

export function loadChessSession(code: string): ChessCredentials | null {
  try {
    const raw = localStorage.getItem(KEY_PREFIX + code);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ChessCredentials;
    if (!parsed?.token || parsed.code !== code) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearChessSession(code: string): void {
  try {
    localStorage.removeItem(KEY_PREFIX + code);
  } catch {
    /* ignore */
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  const payload = (await response.json().catch(() => null)) as
    | { error?: string; code?: string }
    | null;
  if (!response.ok) {
    throw new ApiError(payload?.error ?? "So‘rov bajarilmadi", response.status, payload?.code ?? "error");
  }
  return payload as T;
}

export async function createChessRoom(input: {
  name: string;
  initData?: string;
  botLevel?: BotLevel;
}): Promise<{ state: ChessView; credentials: ChessCredentials }> {
  return request("/api/chess/rooms", { method: "POST", body: JSON.stringify(input) });
}

export async function joinChessRoom(
  code: string,
  input: { name: string; initData?: string },
): Promise<{ state: ChessView; credentials: ChessCredentials; reconnected: boolean }> {
  const session = loadChessSession(code);
  return request(`/api/chess/rooms/${code}/join`, {
    method: "POST",
    body: JSON.stringify({ ...input, token: session?.token }),
  });
}

export async function fetchChessState(
  code: string,
  token: string | null,
): Promise<{ state: ChessView }> {
  return request(`/api/chess/rooms/${code}`, {
    headers: token ? { "x-player-token": token } : undefined,
  });
}

export async function fetchOpenChessRooms(): Promise<{
  rooms: Array<{ code: string; host: string; createdAt: number }>;
}> {
  return request("/api/chess/rooms");
}

export type ChessAction =
  | { type: "move"; from: number; to: number; promotion?: "q" | "r" | "b" | "n" }
  | { type: "resign" }
  | { type: "rematch" }
  | { type: "bot"; level: BotLevel };

export async function sendChessAction(
  code: string,
  token: string,
  action: ChessAction,
): Promise<{ state: ChessView }> {
  return request(`/api/chess/rooms/${code}/action`, {
    method: "POST",
    headers: { "x-player-token": token },
    body: JSON.stringify(action),
  });
}
