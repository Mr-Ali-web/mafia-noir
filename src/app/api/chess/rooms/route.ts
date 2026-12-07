import type { NextRequest } from "next/server";
import { json } from "@/lib/http/api";
import { rateLimit } from "@/lib/http/rate-limit";
import { displayNameFromTelegram, verifyInitData } from "@/lib/telegram/auth";
import { buildChessView, createChessRoom, listOpenChessRooms } from "@/lib/chess/rooms";
import { chessCreateSchema } from "@/lib/chess/schema";
import { chessApiError } from "@/lib/chess/http";
import { recordChessTable, recordMiniAppUser } from "@/lib/server/stats";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const limited = rateLimit(request, "chess:list", 60, 60_000);
  if (!limited.ok) return json({ error: "Juda ko‘p so‘rov." }, 429);
  const now = Date.now();
  return json({ rooms: listOpenChessRooms(now), serverNow: now });
}

export async function POST(request: NextRequest) {
  const limited = rateLimit(request, "chess:create", 10, 60_000);
  if (!limited.ok) {
    return json({ error: "Juda ko‘p stol ochdingiz. Bir daqiqadan keyin urinib ko‘ring." }, 429);
  }
  try {
    const body = chessCreateSchema.parse(await request.json());
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const verified = body.initData && botToken ? verifyInitData(body.initData, botToken) : null;
    const name = verified ? displayNameFromTelegram(verified.user) : body.name;
    const now = Date.now();
    const { room, seat, token } = createChessRoom({
      name,
      telegramId: verified?.user.id ?? null,
      now,
      botLevel: body.botLevel ?? null,
    });
    recordMiniAppUser(
      verified?.user.id ?? null,
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    );
    recordChessTable(Boolean(body.botLevel));
    return json(
      {
        state: buildChessView(room, seat, now),
        credentials: { code: room.code, playerId: seat.id, token },
      },
      201,
    );
  } catch (error) {
    return chessApiError(error);
  }
}
