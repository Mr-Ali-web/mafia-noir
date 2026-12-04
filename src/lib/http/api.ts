import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { GameError } from "@/lib/game/engine";
import type { Room } from "@/lib/game/types";
import { buildView } from "@/lib/game/view";
import { resolvePlayer } from "@/lib/rooms/store";

export function json<T>(body: T, status = 200): NextResponse<T> {
  return NextResponse.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export function apiError(error: unknown): NextResponse {
  if (error instanceof GameError) {
    return json({ error: error.message, code: error.code }, error.status);
  }
  if (error instanceof ZodError) {
    const first = error.issues[0];
    return json(
      {
        error: first?.message ?? "So‘rov formati noto‘g‘ri",
        code: "validation",
        issues: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
      },
      400,
    );
  }
  return json({ error: "Serverda kutilmagan xato. Qayta urinib ko‘r." }, 500);
}

export function readToken(request: Request): string | null {
  const header = request.headers.get("x-player-token");
  if (header && header.length >= 10 && header.length <= 128) return header;
  return null;
}

export function requireViewer(room: Room, request: Request): string {
  const playerId = resolvePlayer(room, readToken(request));
  if (!playerId) {
    throw new GameError("Sessiya topilmadi. Xonaga qayta kiring.", 401, "unauthorized");
  }
  return playerId;
}

export function viewFor(room: Room, request: Request, now: number) {
  const playerId = resolvePlayer(room, readToken(request));
  return buildView(room, playerId, now);
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new GameError("JSON tanasi noto‘g‘ri", 400, "bad_json");
  }
}

export function formatRoomCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
