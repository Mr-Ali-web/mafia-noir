import type { CharacterChoice, CharacterId } from "@/lib/game/characters";
import type { RoomSettings, RoomView } from "@/lib/game/types";

export interface Credentials {
  code: string;
  playerId: string;
  token: string;
}

export interface RoomSummary {
  code: string;
  players: number;
  seats: number;
  phase: RoomView["phase"];
  round: number;
  hostName: string;
  hostCharacter: CharacterId;
  createdAt: number;
}

export interface RoomsResponse {
  rooms: RoomSummary[];
  openCount: number;
  liveCount: number;
  totalPlayers: number;
  serverNow: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code = "error") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const SESSION_PREFIX = "mafia-noir:session:";
const PROFILE_KEY = "mafia-noir:profile";

export function saveSession(credentials: Credentials): void {
  try {
    window.localStorage.setItem(SESSION_PREFIX + credentials.code, JSON.stringify(credentials));
  } catch {
    // Private mode can block storage; the in-memory session still works.
  }
}

export function loadSession(code: string): Credentials | null {
  try {
    const raw = window.localStorage.getItem(SESSION_PREFIX + code.toUpperCase());
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Credentials;
    if (!parsed?.token || !parsed?.playerId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSession(code: string): void {
  try {
    window.localStorage.removeItem(SESSION_PREFIX + code.toUpperCase());
  } catch {
    // ignore
  }
}

export interface Profile {
  name: string;
  character: CharacterChoice;
}

export function loadProfile(): Profile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Profile;
    if (!parsed?.name) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
    cache: "no-store",
  });
  const data = (await response.json().catch(() => null)) as
    | (T & { error?: string; code?: string })
    | null;
  if (!response.ok || !data) {
    throw new ApiError(
      data?.error ?? "Server javob bermadi. Aloqani tekshir.",
      response.status,
      data?.code ?? "request_failed",
    );
  }
  return data;
}

export function createRoom(input: {
  name: string;
  character: CharacterChoice;
  settings?: Partial<RoomSettings>;
  initData?: string;
}): Promise<{ state: RoomView; credentials: Credentials }> {
  return request("/api/rooms", { method: "POST", body: JSON.stringify(input) });
}

export function joinRoom(
  code: string,
  input: { name: string; character: CharacterChoice; initData?: string },
): Promise<{ state: RoomView; credentials: Credentials; reconnected: boolean }> {
  return request(`/api/rooms/${encodeURIComponent(code)}/join`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function fetchRoom(
  code: string,
  token: string | null,
  signal?: AbortSignal,
): Promise<{ state: RoomView }> {
  return request(`/api/rooms/${encodeURIComponent(code)}`, {
    method: "GET",
    headers: token ? { "x-player-token": token } : {},
    signal,
  });
}

export type RoomAction =
  | { type: "ready"; ready: boolean }
  | { type: "character"; character: CharacterId }
  | { type: "start" }
  | { type: "night"; targetId: string }
  | { type: "vote"; targetId: string | "skip" }
  | { type: "chat"; text: string; channel?: "town" | "mafia" }
  | { type: "settings"; settings: Partial<RoomSettings> }
  | { type: "kick"; playerId: string }
  | { type: "leave" };

export function sendAction(
  code: string,
  token: string,
  action: RoomAction,
): Promise<{ state?: RoomView; ok?: boolean }> {
  return request(`/api/rooms/${encodeURIComponent(code)}/action`, {
    method: "POST",
    headers: { "x-player-token": token },
    body: JSON.stringify(action),
  });
}

export function fetchRooms(): Promise<RoomsResponse> {
  return request("/api/rooms", { method: "GET" });
}
