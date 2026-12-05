import { beforeEach, describe, expect, it } from "vitest";
import { squareIndex, START_FEN } from "@/lib/chess/engine";
import {
  buildChessView,
  ChessError,
  createChessRoom,
  joinChessRoom,
  playChessMove,
  requestChessRematch,
  resignChessGame,
} from "@/lib/chess/rooms";

const sq = (name: string) => squareIndex(name)!;

describe("chess rooms", () => {
  beforeEach(() => {
    const store = globalThis as typeof globalThis & { __mafiaNoirChess?: { rooms: Map<string, unknown> } };
    store.__mafiaNoirChess?.rooms.clear();
  });

  it("seats a host as white and a guest as black", () => {
    const now = 1_000_000;
    const { room, seat } = createChessRoom({ name: "Ali", telegramId: null, now });
    expect(seat.color).toBe("w");
    expect(room.state.board.filter(Boolean)).toHaveLength(32);

    const joined = joinChessRoom({
      code: room.code,
      name: "Vali",
      telegramId: null,
      token: null,
      now: now + 1000,
    });
    expect(joined.seat.color).toBe("b");
    expect(joined.reconnected).toBe(false);

    const view = buildChessView(room, seat, now + 1000);
    expect(view.needsOpponent).toBe(false);
    expect(view.players.map((player) => player.name)).toEqual(["Ali", "Vali"]);
    expect(view.fen).toBe(START_FEN);
  });

  it("refuses a third player but reconnects a seated one", () => {
    const now = 2_000_000;
    const { room, token } = createChessRoom({ name: "Ali", telegramId: null, now });
    joinChessRoom({ code: room.code, name: "Vali", telegramId: null, token: null, now: now + 1 });
    expect(() =>
      joinChessRoom({ code: room.code, name: "Uchinchi", telegramId: null, token: null, now: now + 2 }),
    ).toThrow(ChessError);

    const back = joinChessRoom({
      code: room.code,
      name: "Ali",
      telegramId: null,
      token,
      now: now + 3,
    });
    expect(back.reconnected).toBe(true);
    expect(back.seat.color).toBe("w");
    expect(back.token).not.toBe(token);
  });

  it("only accepts legal moves from the player whose turn it is", () => {
    const now = 3_000_000;
    const { room, seat: white } = createChessRoom({ name: "Ali", telegramId: null, now });
    const { seat: black } = joinChessRoom({
      code: room.code,
      name: "Vali",
      telegramId: null,
      token: null,
      now: now + 1,
    });

    expect(() => playChessMove(room, black, { from: sq("e7"), to: sq("e5") }, now + 2)).toThrow(
      /yurishingiz/,
    );
    expect(() =>
      playChessMove(room, white, { from: sq("e2"), to: sq("e5") }, now + 3),
    ).toThrow(/qoidaga/);

    playChessMove(room, white, { from: sq("e2"), to: sq("e4") }, now + 4);
    expect(room.state.turn).toBe("b");
    expect(room.history.at(-1)?.san).toBe("e4");

    playChessMove(room, black, { from: sq("e7"), to: sq("e5") }, now + 5);
    expect(room.state.turn).toBe("w");
    expect(room.history).toHaveLength(2);
  });

  it("ends the game on resignation and restarts with swapped colours", () => {
    const now = 4_000_000;
    const { room, seat: white } = createChessRoom({ name: "Ali", telegramId: null, now });
    const { seat: black } = joinChessRoom({
      code: room.code,
      name: "Vali",
      telegramId: null,
      token: null,
      now: now + 1,
    });

    playChessMove(room, white, { from: sq("d2"), to: sq("d4") }, now + 2);
    resignChessGame(room, black, now + 3);
    const view = buildChessView(room, white, now + 4);
    expect(view.status.over).toBe(true);
    expect(view.status.reason).toBe("resign");
    expect(view.status.winner).toBe("w");

    requestChessRematch(room, white, now + 5);
    expect(room.rematchVotes).toEqual(["w"]);
    requestChessRematch(room, black, now + 6);
    expect(room.history).toHaveLength(0);
    expect(room.resignedBy).toBeNull();
    expect(room.state.board[sq("e2")]).toEqual({ type: "p", color: "w" });
    expect(room.seats.find((seat) => seat.id === white.id)?.color).toBe("b");
    expect(room.seats.find((seat) => seat.id === black.id)?.color).toBe("w");
  });
});
