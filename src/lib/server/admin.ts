import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "noir_admin";

export function adminToken(): string | null {
  const token = process.env.ADMIN_TOKEN;
  return token && token.length >= 16 ? token : null;
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function keyMatches(candidate: string): boolean {
  const token = adminToken();
  if (!token) return false;
  return timingSafeEqual(digest(candidate), digest(token));
}

export async function isAdmin(): Promise<boolean> {
  const token = adminToken();
  if (!token) return false;
  const jar = await cookies();
  const cookie = jar.get(ADMIN_COOKIE)?.value;
  if (!cookie) return false;
  const expected = digest(token).toString("hex");
  if (cookie.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(cookie), Buffer.from(expected));
}

export function sessionValue(): string | null {
  const token = adminToken();
  return token ? digest(token).toString("hex") : null;
}
