import type { NextRequest } from "next/server";
import type { CharacterChoice } from "@/lib/game/characters";
import { apiError, json } from "@/lib/http/api";
import { createRoomSchema } from "@/lib/http/schemas";
import { rateLimit } from "@/lib/http/rate-limit";
import { buildView } from "@/lib/game/view";
import { createRoomSession, listRooms } from "@/lib/rooms/store";
import { recordMiniAppUser, recordRoomCreated } from "@/lib/server/stats";
import { displayNameFromTelegram, verifyInitData } from "@/lib/telegram/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const limited = rateLimit(request, "rooms:list", 90, 60_000);
  if (!limited.ok) {
    return json({ error: "Juda ko‘p so‘rov. Bir oz kuting." }, 429);
  }
  const now = Date.now();
  const rooms = listRooms(now);
  const open = rooms.filter((room) => room.phase === "lobby");
  const live = rooms.filter((room) => room.phase !== "lobby");
  return json({
    rooms: open,
    openCount: open.length,
    liveCount: live.length,
    totalPlayers: rooms.reduce((sum, room) => sum + room.players, 0),
    serverNow: now,
  });
}

export async function POST(request: NextRequest) {
  const limited = rateLimit(request, "rooms:create", 12, 60_000);
  if (!limited.ok) {
    return json({ error: "Juda ko‘p xona ochdingiz. Bir daqiqadan keyin urinib ko‘ring." }, 429);
  }
  try {
    const body = createRoomSchema.parse(await request.json());
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const verified = body.initData && botToken ? verifyInitData(body.initData, botToken) : null;
    const name = verified ? displayNameFromTelegram(verified.user) : body.name;
    const now = Date.now();
    const { room, playerId, token } = createRoomSession({
      name,
      character: body.character as CharacterChoice,
      settings: body.settings,
      telegramId: verified?.user.id ?? null,
      now,
    });
    recordMiniAppUser(
      verified?.user.id ?? null,
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    );
    recordRoomCreated();
    return json(
      {
        state: buildView(room, playerId, now),
        credentials: { code: room.code, playerId, token },
      },
      201,
    );
  } catch (error) {
    return apiError(error);
  }
}
