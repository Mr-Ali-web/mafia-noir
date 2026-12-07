import { describe, expect, it } from "vitest";
import {
  actNight,
  addChat,
  addPlayer,
  advance,
  createRoom,
  makeRoomCode,
  mafiaKiller,
  normalizeName,
  normalizeRoomCode,
  removePlayer,
  startGame,
  vote,
  GameError,
} from "@/lib/game/engine";
import { buildView } from "@/lib/game/view";
import { roleDistribution } from "@/lib/game/roles";
import type { Player, Room } from "@/lib/game/types";

const T0 = 1_700_000_000_000;

function newRoom(size = 5): Room {
  const { room } = createRoom({
    code: "ABCDE",
    hostName: "Host",
    character: "don",
    tokenHash: "host-hash",
    telegramId: null,
    now: T0,
  });
  for (let i = 1; i < size; i += 1) {
    addPlayer(room, {
      name: `P${i}`,
      character: "diva",
      tokenHash: `hash-${i}`,
      telegramId: null,
      now: T0 + i,
    });
  }
  room.players.forEach((p) => {
    p.ready = true;
  });
  return room;
}

function started(size = 5): Room {
  const room = newRoom(size);
  startGame(room, room.hostId, T0 + 100);
  return room;
}

function byRole(room: Room, role: Player["role"]): Player {
  const found = room.players.find((p) => p.role === role);
  if (!found) throw new Error(`missing role ${role}`);
  return found;
}

function expectGameError(fn: () => void, code: string) {
  try {
    fn();
    throw new Error("expected GameError");
  } catch (error) {
    expect(error).toBeInstanceOf(GameError);
    expect((error as InstanceType<typeof GameError>).code).toBe(code);
  }
}

describe("roles", () => {
  it("assigns the right mafia count and always includes key roles", () => {
    for (const size of [5, 6, 7, 8, 9, 10]) {
      const roles = roleDistribution(size);
      expect(roles).toHaveLength(size);
      const mafia = roles.filter((r) => r === "don" || r === "mafia");
      expect(mafia.length).toBeGreaterThanOrEqual(2);
      expect(roles).toContain("don");
      expect(roles).toContain("commissar");
      expect(roles).toContain("doctor");
    }
  });

  it("deals roles randomly instead of following join order", () => {
    const mulberry32 = (seed: number) => () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const donByRun = new Set<string>();
    const commissarByRun = new Set<string>();
    [1, 2, 3, 4, 5, 6].forEach((seed) => {
      const room = newRoom(7);
      startGame(room, room.hostId, T0 + 100, mulberry32(seed));
      donByRun.add(byRole(room, "don").name);
      commissarByRun.add(byRole(room, "commissar").name);
    });
    expect(donByRun.size).toBeGreaterThan(1);
    expect(commissarByRun.size).toBeGreaterThan(1);
  });
});

describe("room lifecycle", () => {
  it("generates readable room codes and normalizes input", () => {
    const code = makeRoomCode(() => 0.1);
    expect(code).toHaveLength(5);
    expect(normalizeRoomCode(" ab-cde ")).toBe("ABCDE");
    expect(normalizeName("  Don   Salvatore ")).toBe("Don Salvatore");
  });

  it("starts only when everyone is ready", () => {
    const room = newRoom(5);
    room.players[2].ready = false;
    expectGameError(() => startGame(room, room.hostId, T0 + 50), "not_ready");
    room.players[2].ready = true;
    startGame(room, room.hostId, T0 + 50);
    expect(room.phase).toBe("night");
    expect(room.round).toBe(1);
  });

  it("rejects a fourth player over capacity", () => {
    const room = newRoom(5);
    room.players.forEach((p) => {
      p.ready = true;
    });
    room.settings.seats = 5;
    expectGameError(
      () =>
        addPlayer(room, {
          name: "Extra",
          character: "consul",
          tokenHash: "x",
          telegramId: null,
          now: T0,
        }),
      "room_full",
    );
  });

  it("hands the host role to the earliest player when the host leaves", () => {
    const room = newRoom(3);
    const hostId = room.hostId;
    removePlayer(room, hostId, T0 + 10);
    expect(room.players).toHaveLength(2);
    expect(room.players.find((p) => p.isHost)).toBeTruthy();
    expect(room.hostId).not.toBe(hostId);
  });

  it("rejects duplicate display names", () => {
    const room = newRoom(3);
    expectGameError(
      () =>
        addPlayer(room, {
          name: "host",
          character: "consul",
          tokenHash: "x",
          telegramId: null,
          now: T0,
        }),
      "name_taken",
    );
  });
});

describe("night phase", () => {
  it("kills the don's target when the doctor protects elsewhere", () => {
    const room = started(6);
    const don = byRole(room, "don");
    const doctor = byRole(room, "doctor");
    const victim = byRole(room, "civilian");
    const other = room.players.find((p) => p.id !== victim.id && p.id !== doctor.id)!;
    actNight(room, doctor.id, other.id, T0 + 110);
    actNight(room, don.id, victim.id, T0 + 120);
    advance(room, T0 + 100 + room.settings.nightSeconds * 1000 + 1);
    expect(victim.alive).toBe(false);
    expect(room.lastNightResult).toEqual({ killedId: victim.id, saved: false });
    expect(room.phase).toBe("dawn");
  });

  it("saves the target when the doctor protects them", () => {
    const room = started();
    const don = byRole(room, "don");
    const doctor = byRole(room, "doctor");
    const victim = byRole(room, "civilian");
    actNight(room, don.id, victim.id, T0 + 110);
    actNight(room, doctor.id, victim.id, T0 + 120);
    advance(room, T0 + 100 + room.settings.nightSeconds * 1000 + 1);
    expect(victim.alive).toBe(true);
    expect(room.lastNightResult?.saved).toBe(true);
    expect(room.lastNightResult?.killedId).toBeNull();
  });

  it("shares one kill slot among mafia and blocks town from acting at night", () => {
    const room = started();
    const don = byRole(room, "don");
    const mafia = byRole(room, "mafia");
    const town = byRole(room, "civilian");
    expectGameError(() => actNight(room, mafia.id, town.id, T0 + 100), "not_killer");
    expectGameError(() => actNight(room, town.id, don.id, T0 + 100), "no_action");
    actNight(room, don.id, town.id, T0 + 100);
    expect(room.night.killTarget).toBe(town.id);
  });

  it("gives the commissar a private investigation result", () => {
    const room = started();
    const commissar = byRole(room, "commissar");
    const mafia = byRole(room, "mafia");
    actNight(room, commissar.id, mafia.id, T0 + 110);
    const don = byRole(room, "don");
    const civilian = byRole(room, "civilian");
    actNight(room, don.id, civilian.id, T0 + 120);
    advance(room, T0 + 100 + room.settings.nightSeconds * 1000 + 1);
    expect(commissar.investigations).toHaveLength(1);
    expect(commissar.investigations[0].team).toBe("mafia");

    const view = buildView(room, commissar.id, T0 + 2000);
    expect(view.you?.investigations[0]?.team).toBe("mafia");
    const townView = buildView(room, civilian.id, T0 + 2000);
    expect(townView.you?.investigations).toEqual([]);
  });

  it("resolves the night early once every night actor has acted", () => {
    const room = started();
    const don = byRole(room, "don");
    const doctor = byRole(room, "doctor");
    const commissar = byRole(room, "commissar");
    const target = byRole(room, "mafia");
    actNight(room, don.id, target.id, T0 + 110);
    actNight(room, doctor.id, don.id, T0 + 120);
    actNight(room, commissar.id, don.id, T0 + 130);
    expect(room.phase).toBe("dawn");
  });
});

describe("voting", () => {
  it("eliminates the majority target and records the tally", () => {
    const room = started(6);
    const town = byRole(room, "civilian");
    room.phase = "vote";
    room.phaseEndsAt = T0 + 10_000;
    room.votes = {};
    const mafia = room.players.filter((p) => p.team === "mafia");
    const voters = room.players;
    // three votes for the town player, two for a mafia player
    vote(room, voters.find((p) => p.team === "mafia")!.id, town.id, T0 + 200);
    vote(room, mafia[1].id, town.id, T0 + 210);
    vote(room, byRole(room, "doctor").id, town.id, T0 + 220);
    vote(room, voters.find((p) => p.role === "commissar")!.id, mafia[1].id, T0 + 230);
    vote(room, town.id, mafia[1].id, T0 + 240);
    advance(room, T0 + 20_000);
    expect(room.phase).toBe("verdict");
    expect(town.alive).toBe(false);
    expect(room.lastVoteResult?.tally[town.id]).toBe(3);
  });

  it("reports a tie when the top counts are equal", () => {
    const room = started(6);
    room.phase = "vote";
    room.phaseEndsAt = T0 + 10_000;
    const alive = room.players;
    alive.forEach((voter, index) => {
      const target = alive[(index + 1) % alive.length];
      vote(room, voter.id, target.id, T0 + 300);
    });
    expect(room.lastVoteResult?.tie).toBe(true);
  });

  it("finishes the game when mafia reach parity", () => {
    const room = started();
    const civilian = byRole(room, "civilian");
    room.phase = "vote";
    room.phaseEndsAt = T0 + 10_000;
    room.votes = {};
    const alive = room.players;
    for (const voter of alive) {
      if (voter.id === civilian.id) {
        vote(room, voter.id, "skip", T0 + 400);
      } else {
        vote(room, voter.id, civilian.id, T0 + 400);
      }
    }
    expect(civilian.alive).toBe(false);
    expect(room.phase).toBe("finished");
    expect(room.winner).toBe("mafia");
  });
});

describe("chat", () => {
  it("keeps town silent at night and filters mafia chat from town view", () => {
    const room = started();
    const town = byRole(room, "civilian");
    const don = byRole(room, "don");
    expectGameError(() => addChat(room, town.id, "men tirikman", T0 + 200), "night_chat");
    const message = addChat(room, don.id, "nishon tayyor", T0 + 200);
    expect(message.channel).toBe("mafia");
    const townView = buildView(room, town.id, T0 + 300);
    expect(townView.chat).toHaveLength(0);
    const mafiaView = buildView(room, don.id, T0 + 300);
    expect(mafiaView.chat).toHaveLength(1);
    expect(mafiaView.chat[0].text).toBe("nishon tayyor");
  });

  it("rate limits repeated messages", () => {
    const room = newRoom(5);
    addChat(room, room.hostId, "salom", T0 + 1000);
    expectGameError(() => addChat(room, room.hostId, "yana", T0 + 1300), "slow_down");
  });
});

describe("privacy", () => {
  it("never exposes roles or tokens in the public view", () => {
    const room = started();
    const view = buildView(room, room.players[1].id, T0 + 500);
    const serialized = JSON.stringify(view.players);
    expect(JSON.stringify(view)).not.toContain("tokenHash");
    expect(serialized).not.toContain('"role"');
    for (const player of view.players) {
      expect(Object.keys(player)).not.toContain("role");
    }
    expect(view.you?.role).toBe(room.players[1].role);
  });

  it("hides roles in the lobby and reveals them to the owner in game", () => {
    const room = newRoom(5);
    const lobbyView = buildView(room, room.players[0].id, T0);
    expect(lobbyView.you?.role).toBeNull();
    const gameView = started();
    const view = buildView(gameView, gameView.players[0].id, T0 + 500);
    expect(view.you?.role).not.toBeNull();
  });

  it("reveals every role to everyone once the game is finished", () => {
    const room = started();
    room.phase = "finished";
    const view = buildView(room, room.players[3].id, T0 + 500);
    expect(view.players.map((p) => p.id)).toEqual(room.players.map((p) => p.id));
    expect(view.players.map((p) => p.role)).toEqual(room.players.map((p) => p.role));
  });
});

describe("night killer selection", () => {
  it("picks the don even when the don joined after another mafia", () => {
    const room = started();
    const don = byRole(room, "don");
    const mafia = byRole(room, "mafia");
    don.joinedAt = T0 + 1000;
    mafia.joinedAt = T0 + 1;
    expect(mafiaKiller(room)).toBe(don);
  });

  it("falls back to the earliest-joined mafia and skips the dead", () => {
    const room = started();
    const don = byRole(room, "don");
    const mafia = byRole(room, "mafia");
    const extra = byRole(room, "doctor");
    extra.role = "mafia";
    extra.team = "mafia";
    don.alive = false;
    mafia.joinedAt = T0 + 5;
    extra.joinedAt = T0 + 2;
    expect(mafiaKiller(room)).toBe(extra);
    extra.alive = false;
    expect(mafiaKiller(room)).toBe(mafia);
    mafia.alive = false;
    expect(mafiaKiller(room)).toBeNull();
  });

  it("matches the reference ordering across generated rooms", () => {
    const reference = (room: Room): Player | null => {
      const order = room.players
        .filter((p) => p.alive && p.team === "mafia")
        .sort((a, b) => {
          if (a.role === "don") return -1;
          if (b.role === "don") return 1;
          return a.joinedAt - b.joinedAt;
        });
      return order[0] ?? null;
    };
    let seed = 20261205;
    const next = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (let round = 0; round < 200; round += 1) {
      const room = started();
      const don = byRole(room, "don");
      const mafia = byRole(room, "mafia");
      room.players.forEach((player) => {
        player.joinedAt = T0 + Math.floor(next() * 1000);
        player.alive = next() > 0.3;
      });
      if (round % 5 === 0) don.alive = false;
      if (round % 7 === 0) don.role = "civilian";
      if (round % 7 === 0) don.team = "town";
      if (round % 3 === 0) {
        mafia.role = "don";
        mafia.team = "mafia";
        if (round % 5 !== 0) don.role = "mafia";
      }
      expect(mafiaKiller(room)?.id ?? null, `round ${round}`).toBe(
        reference(room)?.id ?? null,
      );
    }
  });
});
