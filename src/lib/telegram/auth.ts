import { createHmac, timingSafeEqual } from "node:crypto";

export interface TelegramUser {
  id: string;
  firstName: string;
  lastName: string | null;
  username: string | null;
  languageCode: string | null;
  photoUrl: string | null;
}

export interface VerifiedInitData {
  user: TelegramUser;
  authDate: number;
  queryId: string | null;
}

const MAX_AGE_SECONDS = 60 * 60 * 24;

export function verifyInitData(
  initData: string,
  botToken: string,
  nowMs: number = Date.now(),
): VerifiedInitData | null {
  if (!initData || !botToken) return null;
  let params: URLSearchParams;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return null;
  }
  const hash = params.get("hash");
  const authDateRaw = params.get("auth_date");
  if (!hash || !authDateRaw) return null;

  const pairs: string[] = [];
  for (const [key, value] of params.entries()) {
    if (key === "hash" || key === "signature") continue;
    pairs.push(`${key}=${value}`);
  }
  pairs.sort();
  const dataCheckString = pairs.join("\n");
  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const computed = createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  const received = Buffer.from(hash, "hex");
  const expected = Buffer.from(computed, "hex");
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;

  const authDate = Number(authDateRaw);
  if (!Number.isFinite(authDate)) return null;
  if (nowMs / 1000 - authDate > MAX_AGE_SECONDS) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(params.get("user") ?? "null");
  } catch {
    return null;
  }
  const raw = parsed as Record<string, unknown> | null;
  if (!raw || typeof raw.id !== "number") return null;

  return {
    user: {
      id: String(raw.id),
      firstName: typeof raw.first_name === "string" ? raw.first_name : "O‘yinchi",
      lastName: typeof raw.last_name === "string" ? raw.last_name : null,
      username: typeof raw.username === "string" ? raw.username : null,
      languageCode: typeof raw.language_code === "string" ? raw.language_code : null,
      photoUrl: typeof raw.photo_url === "string" ? raw.photo_url : null,
    },
    authDate,
    queryId: params.get("query_id"),
  };
}

export function displayNameFromTelegram(user: TelegramUser): string {
  const full = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
  return full.slice(0, 20) || "O‘yinchi";
}
