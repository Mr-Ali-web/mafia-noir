import type { NextRequest } from "next/server";
import { json, readToken } from "@/lib/http/api";
import { rateLimit } from "@/lib/http/rate-limit";
import { buildChessView, findChessRoom, resolveSeat, touchSeat } from "@/lib/chess/rooms";
import { chessApiError } from "@/lib/chess/http";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const limited = rateLimit(request, "chess:state", 400, 60_000);
  if (!limited.ok) return json({ error: "Juda ko‘p so‘rov." }, 429);
  try {
    const { code } = await context.params;
    const now = Date.now();
    const room = findChessRoom(code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8), now);
    if (!room) return json({ error: "Xona topilmadi yoki yopilgan", code: "room_not_found" }, 404);
    const seat = resolveSeat(room, readToken(request));
    if (seat) touchSeat(room, seat, now);
    return json({ state: buildChessView(room, seat, now) });
  } catch (error) {
    return chessApiError(error);
  }
}
