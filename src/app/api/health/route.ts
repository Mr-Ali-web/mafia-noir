import { json } from "@/lib/http/api";

export const dynamic = "force-dynamic";

export function GET() {
  return json({ ok: true, at: new Date().toISOString() });
}
