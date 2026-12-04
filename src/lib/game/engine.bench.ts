import { bench, describe } from "vitest";
import { addPlayer, advance, createRoom, startGame } from "./engine";
import { buildView } from "./view";
import { roleDistribution } from "./roles";
import type { Room } from "./types";

const NOW = 1_700_000_000_000;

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
  startGame(room, room.hostId, NOW + 100);
  return room;
}

describe("room state throughput", () => {
  const room = makeGame();
  const viewer = room.players[0].id;

  bench("buildView (10 players)", () => {
    buildView(room, viewer, NOW + 500);
  });

  bench("advance across a full night", () => {
    const copy = makeGame();
    advance(copy, NOW + 100 + copy.settings.nightSeconds * 1000 + 1);
  });

  bench("role distribution (10 players)", () => {
    roleDistribution(10);
  });
});
