import type { NextRequest } from "next/server";
import { apiError, formatRoomCode, json } from "@/lib/http/api";
import { rateLimit } from "@/lib/http/rate-limit";
import { joinRoomSchema } from "@/lib/http/schemas";
import { buildView } from "@/lib/game/view";
import { joinRoomSession } from "@/lib/rooms/store";
import { recordMiniAppUser, recordRoomJoined } from "@/lib/server/stats";
import { displayNameFromTelegram, verifyInitData } from "@/lib/telegram/auth";
import type { CharacterChoice } from "@/lib/game/characters";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const limited = rateLimit(request, "rooms:join", 40, 60_000);
  if (!limited.ok) {
    return json({ error: "Juda ko‘p urinish. Bir daqiqadan keyin qayta urinib ko‘ring." }, 429);
  }
  try {
    const { code } = await context.params;
    const body = joinRoomSchema.parse(await request.json());
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const verified = body.initData && botToken ? verifyInitData(body.initData, botToken) : null;
    const name = verified ? displayNameFromTelegram(verified.user) : body.name;
    const now = Date.now();
    const { room, playerId, token, reconnected } = joinRoomSession({
      code: formatRoomCode(code),
      name,
      character: body.character as CharacterChoice,
      telegramId: verified?.user.id ?? null,
      now,
    });
    if (!reconnected) {
      recordMiniAppUser(
        verified?.user.id ?? null,
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
      );
      recordRoomJoined();
    }
    return json({
      state: buildView(room, playerId, now),
      credentials: { code: room.code, playerId, token },
      reconnected,
    });
  } catch (error) {
    return apiError(error);
  }
}
