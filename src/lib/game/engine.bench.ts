import { bench, describe } from "vitest";
import { addPlayer, advance, createRoom, startGame } from "./engine";
import { buildView } from "./view";
import { roleDistribution } from "./roles";
import type { Room } from "./types";

const NOW = 1_700_000_000_000;

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGame(size = 10): Room {
  const { room } = createRoom({
    code: "BENCH",
    hostName: "Bench Host",
    character: "don",
    tokenHash: "bench-host",
    telegramId: null,
    settings: { seats: 10 },
    now: NOW,
  });
  for (let i = 1; i < size; i += 1) {
    addPlayer(room, {
      name: `Benchi ${i}`,
      character: "diva",
      tokenHash: `bench-${i}`,
      telegramId: null,
      now: NOW + i,
    });
  }
  room.players.forEach((player) => {
    player.ready = true;
  });
  startGame(room, room.hostId, NOW + 100, seeded(7));
  return room;
}

function cloneRoom(room: Room): Room {
  return {
    ...room,
    settings: { ...room.settings },
    players: room.players.map((player) => ({
      ...player,
      investigations: player.investigations.slice(),
    })),
    night: { ...room.night },
    votes: { ...room.votes },
    chat: room.chat.slice(),
    log: room.log.slice(),
  };
}

describe("room state throughput", () => {
  const room = makeGame();
  const viewer = room.players[0].id;
  const nightOver = NOW + 100 + room.settings.nightSeconds * 1000 + 1;

  bench("buildView (10 players)", () => {
    buildView(room, viewer, NOW + 500);
  });

  bench("advance across a full night", () => {
    advance(cloneRoom(room), nightOver);
  });

  bench("role distribution (10 players)", () => {
    roleDistribution(10);
  });
});
