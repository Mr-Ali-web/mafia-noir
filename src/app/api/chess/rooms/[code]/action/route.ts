import type { NextRequest } from "next/server";
import { json, readToken } from "@/lib/http/api";
import { rateLimit } from "@/lib/http/rate-limit";
import {
  buildChessView,
  ChessError,
  getChessRoomOrThrow,
  playAgainstBot,
  playChessMove,
  requestChessRematch,
  resignChessGame,
  resolveSeat,
} from "@/lib/chess/rooms";
import { chessActionSchema } from "@/lib/chess/schema";
import { chessApiError } from "@/lib/chess/http";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const limited = rateLimit(request, "chess:action", 180, 60_000);
  if (!limited.ok) return json({ error: "Juda ko‘p amal. Bir oz kuting." }, 429);
  try {
    const { code } = await context.params;
    const now = Date.now();
    const room = getChessRoomOrThrow(
      code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8),
      now,
    );
    const seat = resolveSeat(room, readToken(request));
    if (!seat) throw new ChessError("Sessiya topilmadi. Stolga qayta kiring.", 401, "unauthorized");
    const body = chessActionSchema.parse(await request.json());
    if (body.type === "move") {
      playChessMove(room, seat, { from: body.from, to: body.to, promotion: body.promotion }, now);
    } else if (body.type === "resign") {
      resignChessGame(room, seat, now);
    } else if (body.type === "bot") {
      playAgainstBot(room, seat, body.level, now);
    } else {
      requestChessRematch(room, seat, now);
    }
    return json({ state: buildChessView(room, seat, now) });
  } catch (error) {
    return chessApiError(error);
  }
}
