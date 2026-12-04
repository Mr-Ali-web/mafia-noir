import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { displayNameFromTelegram, verifyInitData } from "@/lib/telegram/auth";

const BOT_TOKEN = "test-bot-token-abc";
const NOW = 1_700_000_000_000;

function sign(params: Record<string, string>, token = BOT_TOKEN): string {
  const pairs = Object.entries(params)
    .map(([key, value]) => `${key}=${value}`)
    .sort();
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  return createHmac("sha256", secret).update(pairs.join("\n")).digest("hex");
}

function buildInitData(overrides: Record<string, string> = {}): string {
  const user = JSON.stringify({
    id: 42,
    first_name: "Aziza",
    last_name: "Karimova",
    username: "aziza",
    language_code: "uz",
  });
  const params: Record<string, string> = {
    auth_date: String(Math.floor(NOW / 1000)),
    query_id: "AAH-test",
    user,
    ...overrides,
  };
  return new URLSearchParams({ ...params, hash: sign(params) }).toString();
}

describe("telegram initData", () => {
  it("accepts a correctly signed payload", () => {
    const result = verifyInitData(buildInitData(), BOT_TOKEN, NOW);
    expect(result).not.toBeNull();
    expect(result?.user.id).toBe("42");
    expect(displayNameFromTelegram(result!.user)).toBe("Aziza Karimova");
  });

  it("rejects a tampered payload", () => {
    const initData = buildInitData();
    const tampered = initData.replace("Aziza", "Mallory");
    expect(verifyInitData(tampered, BOT_TOKEN, NOW)).toBeNull();
  });

  it("rejects a payload signed with another bot token", () => {
    const initData = buildInitData();
    expect(verifyInitData(initData, "another-test-token", NOW)).toBeNull();
  });

  it("rejects stale auth dates", () => {
    const old = buildInitData({ auth_date: String(Math.floor(NOW / 1000) - 60 * 60 * 48) });
    expect(verifyInitData(old, BOT_TOKEN, NOW)).toBeNull();
  });

  it("rejects missing hashes and empty input", () => {
    expect(verifyInitData("", BOT_TOKEN, NOW)).toBeNull();
    const params = new URLSearchParams({ auth_date: String(NOW / 1000) });
    expect(verifyInitData(params.toString(), BOT_TOKEN, NOW)).toBeNull();
  });
});
