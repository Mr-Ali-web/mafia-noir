import type { NextRequest } from "next/server";
import { apiError, formatRoomCode, json, viewFor } from "@/lib/http/api";
import { rateLimit } from "@/lib/http/rate-limit";
import { findRoom } from "@/lib/rooms/store";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, context: { params: Promise<{ code: string }> }) {
  const limited = rateLimit(request, "rooms:state", 240, 60_000);
  if (!limited.ok) {
    return json({ error: "Juda ko‘p so‘rov." }, 429);
  }
  try {
    const { code } = await context.params;
    const now = Date.now();
    const room = findRoom(formatRoomCode(code), now);
    if (!room) return json({ error: "Xona topilmadi yoki yopilgan", code: "room_not_found" }, 404);
    return json({ state: viewFor(room, request, now) });
  } catch (error) {
    return apiError(error);
  }
}
