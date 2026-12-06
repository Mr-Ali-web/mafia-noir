import { json } from "@/lib/http/api";
import { warmState } from "@/lib/server/keep-warm";

export const dynamic = "force-dynamic";

export function GET() {
  const warm = warmState();
  return json({ ok: true, at: new Date().toISOString(), selfPings: warm.pings, selfPingAt: warm.lastAt });
}
