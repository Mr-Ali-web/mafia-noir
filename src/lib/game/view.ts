import { MAX_PLAYERS, MIN_PLAYERS, mafiaKiller } from "./engine";
import type { PublicPlayer, Room, RoomView, YouView } from "./types";

export function buildView(room: Room, viewerId: string | null, now: number): RoomView {
  const viewer = viewerId ? room.players.find((p) => p.id === viewerId) ?? null : null;
  const inGame = room.phase !== "lobby";
  const killer = mafiaKiller(room);
  const mafiaViewer = Boolean(viewer && viewer.team === "mafia" && inGame);

  const finished = room.phase === "finished";
  const players: PublicPlayer[] = room.players.map((p) => {
    const row: PublicPlayer = {
      id: p.id,
      name: p.name,
      character: p.character,
      alive: p.alive,
      ready: p.ready,
      isHost: p.id === room.hostId,
      hasVoted: room.votes[p.id] !== undefined,
      acted: mafiaViewer && p.team === "mafia" && Boolean(room.night.killBy),
    };
    if (finished) row.role = p.role;
    return row;
  });

  const allReady = room.players.length > 0 && room.players.every((p) => p.ready);
  const canStart = room.phase === "lobby" && room.players.length >= MIN_PLAYERS && allReady;
  const startBlockedReason =
    room.phase !== "lobby"
      ? null
      : room.players.length < MIN_PLAYERS
        ? `Boshlash uchun yana ${MIN_PLAYERS - room.players.length} o‘yinchi kerak`
        : !allReady
          ? "Hamma tayyor bo‘lishi kerak"
          : null;

  let you: YouView | null = null;
  if (viewer) {
    const role = inGame ? viewer.role : null;
    const canAct =
      room.phase === "night" &&
      viewer.alive &&
      ((viewer.team === "mafia" && killer?.id === viewer.id) ||
        viewer.role === "doctor" ||
        viewer.role === "commissar");

    let actionRequired = false;
    if (room.phase === "night" && viewer.alive) {
      if (viewer.team === "mafia" && killer?.id === viewer.id) actionRequired = !room.night.killBy;
      else if (viewer.role === "doctor") actionRequired = !room.night.protectBy;
      else if (viewer.role === "commissar") actionRequired = !room.night.checkBy;
    }
    if (room.phase === "vote" && viewer.alive) actionRequired = room.votes[viewer.id] === undefined;

    you = {
      id: viewer.id,
      name: viewer.name,
      character: viewer.character,
      role,
      team: inGame ? viewer.team : null,
      alive: viewer.alive,
      ready: viewer.ready,
      isHost: viewer.id === room.hostId,
      canAct,
      actionRequired,
      investigations: viewer.investigations.map((item) => ({ ...item })),
      teammates:
        mafiaViewer && viewer.team === "mafia"
          ? room.players.filter((p) => p.team === "mafia" && p.id !== viewer.id).map((p) => p.id)
          : [],
      votedFor: room.votes[viewer.id] ?? null,
      nightTarget:
        viewer.team === "mafia"
          ? room.night.killTarget
          : viewer.role === "doctor"
            ? room.night.protectTarget
            : viewer.role === "commissar"
              ? room.night.checkTarget
              : null,
    };
  }

  const chat = room.chat.filter((message) => message.channel === "town" || mafiaViewer);

  return {
    code: room.code,
    phase: room.phase,
    phaseEndsAt: room.phaseEndsAt,
    round: room.round,
    settings: { ...room.settings },
    hostId: room.hostId,
    createdAt: room.createdAt,
    players,
    winner: room.winner,
    lastNightResult: room.lastNightResult ? { ...room.lastNightResult } : null,
    lastVoteResult: room.lastVoteResult
      ? {
          eliminatedId: room.lastVoteResult.eliminatedId,
          tie: room.lastVoteResult.tie,
          tally: { ...room.lastVoteResult.tally },
        }
      : null,
    chat: chat.map((message) => ({ ...message })),
    log: room.log.slice(-30).map((entry) => ({ ...entry })),
    minPlayers: MIN_PLAYERS,
    maxPlayers: MAX_PLAYERS,
    canStart,
    startBlockedReason,
    serverNow: now,
    you,
  };
}
