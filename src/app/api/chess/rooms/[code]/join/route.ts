import type { NextRequest } from "next/server";
import { json, readToken } from "@/lib/http/api";
import { rateLimit } from "@/lib/http/rate-limit";
import { displayNameFromTelegram, verifyInitData } from "@/lib/telegram/auth";
import { buildChessView, joinChessRoom } from "@/lib/chess/rooms";
import { chessJoinSchema } from "@/lib/chess/schema";
import { chessApiError } from "@/lib/chess/http";
import { recordMiniAppUser } from "@/lib/server/stats";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const limited = rateLimit(request, "chess:join", 40, 60_000);
  if (!limited.ok) {
    return json({ error: "Juda ko‘p urinish. Bir daqiqadan keyin qayta urinib ko‘ring." }, 429);
  }
  try {
    const { code } = await context.params;
    const body = chessJoinSchema.parse(await request.json());
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const verified = body.initData && botToken ? verifyInitData(body.initData, botToken) : null;
    const name = verified ? displayNameFromTelegram(verified.user) : body.name;
    const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
    const now = Date.now();
    const { room, seat, token, reconnected } = joinChessRoom({
      code: normalized,
      name,
      telegramId: verified?.user.id ?? null,
      token: body.token ?? readToken(request),
      now,
    });
    if (!reconnected) {
      recordMiniAppUser(
        verified?.user.id ?? null,
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      );
    }
    return json({
      state: buildChessView(room, seat, now),
      credentials: { code: room.code, playerId: seat.id, token },
      reconnected,
    });
  } catch (error) {
    return chessApiError(error);
  }
}
