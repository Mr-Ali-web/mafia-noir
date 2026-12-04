import type { CharacterId } from "./characters";

export type RoleId = "don" | "mafia" | "commissar" | "doctor" | "civilian";
export type Team = "mafia" | "town";
export type Phase = "lobby" | "night" | "dawn" | "day" | "vote" | "verdict" | "finished";
export type ChatChannel = "town" | "mafia";

export interface RoomSettings {
  seats: number;
  nightSeconds: number;
  daySeconds: number;
  voteSeconds: number;
}

export interface Investigation {
  round: number;
  targetId: string;
  team: Team;
}

export interface Player {
  id: string;
  name: string;
  character: CharacterId;
  role: RoleId;
  team: Team;
  isHost: boolean;
  alive: boolean;
  ready: boolean;
  joinedAt: number;
  tokenHash: string;
  telegramId: string | null;
  investigations: Investigation[];
  lastChatAt: number;
}

export interface NightState {
  killTarget: string | null;
  killBy: string | null;
  protectTarget: string | null;
  protectBy: string | null;
  checkTarget: string | null;
  checkBy: string | null;
}

export interface ChatMessage {
  id: string;
  at: number;
  playerId: string;
  name: string;
  character: CharacterId;
  channel: ChatChannel;
  text: string;
}

export type LogKind = "phase" | "death" | "vote" | "system" | "return";

export interface LogEntry {
  id: string;
  at: number;
  kind: LogKind;
  text: string;
}

export interface NightResult {
  killedId: string | null;
  saved: boolean;
}

export interface VoteResult {
  eliminatedId: string | null;
  tie: boolean;
  tally: Record<string, number>;
}

export interface Room {
  code: string;
  hostId: string;
  createdAt: number;
  updatedAt: number;
  phase: Phase;
  phaseEndsAt: number | null;
  round: number;
  settings: RoomSettings;
  players: Player[];
  winner: Team | null;
  night: NightState;
  votes: Record<string, string | "skip">;
  chat: ChatMessage[];
  log: LogEntry[];
  lastNightResult: NightResult | null;
  lastVoteResult: VoteResult | null;
}

export interface PublicPlayer {
  id: string;
  name: string;
  character: CharacterId;
  alive: boolean;
  ready: boolean;
  isHost: boolean;
  hasVoted: boolean;
  acted: boolean;
  role?: RoleId;
}

export interface YouView {
  id: string;
  name: string;
  character: CharacterId;
  role: RoleId | null;
  team: Team | null;
  alive: boolean;
  ready: boolean;
  isHost: boolean;
  canAct: boolean;
  actionRequired: boolean;
  investigations: Investigation[];
  teammates: string[];
  votedFor: string | null;
  nightTarget: string | null;
}

export interface RoomView {
  code: string;
  phase: Phase;
  phaseEndsAt: number | null;
  round: number;
  settings: RoomSettings;
  hostId: string;
  createdAt: number;
  players: PublicPlayer[];
  winner: Team | null;
  lastNightResult: NightResult | null;
  lastVoteResult: VoteResult | null;
  chat: ChatMessage[];
  log: LogEntry[];
  minPlayers: number;
  maxPlayers: number;
  canStart: boolean;
  startBlockedReason: string | null;
  serverNow: number;
  you: YouView | null;
}
