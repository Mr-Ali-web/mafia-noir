import type { NextRequest } from "next/server";
import { apiError, formatRoomCode, json, readJson, requireViewer } from "@/lib/http/api";
import { rateLimit } from "@/lib/http/rate-limit";
import { actionSchema } from "@/lib/http/schemas";
import { buildView } from "@/lib/game/view";
import { findRoom, performAction } from "@/lib/rooms/store";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const limited = rateLimit(request, "rooms:action", 180, 60_000);
  if (!limited.ok) {
    return json({ error: "Juda ko‘p amal. Bir oz kuting." }, 429);
  }
  try {
    const { code } = await context.params;
    const now = Date.now();
    const room = findRoom(formatRoomCode(code), now);
    if (!room) return json({ error: "Xona topilmadi yoki yopilgan", code: "room_not_found" }, 404);
    const playerId = requireViewer(room, request);
    const action = actionSchema.parse(await readJson(request));
    performAction(room, playerId, action, now);
    if (action.type === "leave") {
      return json({ ok: true });
    }
    return json({ state: buildView(room, playerId, now) });
  } catch (error) {
    return apiError(error);
  }
}
