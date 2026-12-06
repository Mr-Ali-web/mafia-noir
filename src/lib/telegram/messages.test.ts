import { describe, expect, it } from "vitest";
import {
  arcadeText,
  chessText,
  gamesText,
  helpText,
  inviteLink,
  inviteText,
  mafiaText,
  miniAppUrl,
  parseCommand,
  resolveLocale,
  roomCodeFromPayload,
  roomText,
  roomsText,
  unknownText,
  welcomeText,
} from "./messages";

describe("resolveLocale", () => {
  it("maps Telegram language codes", () => {
    expect(resolveLocale("uz")).toBe("uz");
    expect(resolveLocale("uz-Latn")).toBe("uz");
    expect(resolveLocale("ru")).toBe("ru");
    expect(resolveLocale("uk")).toBe("ru");
    expect(resolveLocale("en-GB")).toBe("en");
  });

  it("falls back to Uzbek for unknown or missing codes", () => {
    expect(resolveLocale(undefined)).toBe("uz");
    expect(resolveLocale(null)).toBe("uz");
    expect(resolveLocale("tr")).toBe("uz");
  });
});

describe("parseCommand", () => {
  it("reads command, payload and mention", () => {
    expect(parseCommand("/start room_AB12")).toEqual({
      name: "start",
      payload: "room_AB12",
      addressed: false,
    });
    expect(parseCommand("/rooms@funnny1_bot")).toEqual({
      name: "rooms",
      payload: "",
      addressed: true,
    });
  });

  it("accepts Uzbek aliases", () => {
    expect(parseCommand("/xonalar")?.name).toBe("rooms");
    expect(parseCommand("/taklif AB12")?.name).toBe("invite");
    expect(parseCommand("/yordam")?.name).toBe("help");
    expect(parseCommand("/oyna")?.name).toBe("play");
    expect(parseCommand("/oyinlar")?.name).toBe("games");
    expect(parseCommand("/javon")?.name).toBe("games");
    expect(parseCommand("/shaxmat")?.name).toBe("chess");
  });

  it("ignores plain text and unknown commands", () => {
    expect(parseCommand("salom")).toBeNull();
    expect(parseCommand("/nomalum")).toBeNull();
  });
});

describe("roomCodeFromPayload", () => {
  it("normalizes room_ payloads and bare codes", () => {
    expect(roomCodeFromPayload("room_ab12")).toBe("AB12");
    expect(roomCodeFromPayload("ab12")).toBe("AB12");
    expect(roomCodeFromPayload("a1b-2c")).toBe("A1B2C");
  });

  it("rejects payloads too short to be a code", () => {
    expect(roomCodeFromPayload("")).toBeNull();
    expect(roomCodeFromPayload("ab1")).toBeNull();
  });
});

describe("links", () => {
  it("builds mini app urls with and without a room", () => {
    expect(miniAppUrl("https://app.example/")).toBe("https://app.example/play");
    expect(miniAppUrl("https://app.example", "AB12")).toBe(
      "https://app.example/play?join=AB12",
    );
  });

  it("builds invite links that carry the room as startapp payload", () => {
    expect(inviteLink("funnny1_bot", "ab12")).toBe(
      "https://t.me/funnny1_bot?startapp=room_AB12",
    );
  });
});

describe("texts", () => {
  it("welcome includes the invited room only when given", () => {
    const plain = welcomeText("uz", "Ali");
    expect(plain).toContain("Ali");
    expect(plain).not.toContain("taklif qilishdi");

    const invited = welcomeText("uz", "Ali", "AB12");
    expect(invited).toContain("AB12");
    expect(invited).toContain("taklif qilishdi");
  });

  it("escapes names so markup cannot be injected", () => {
    expect(welcomeText("en", "<b>x</b>")).toContain("&lt;b&gt;x&lt;/b&gt;");
  });

  it("every locale has its own help, room, invite and fallback text", () => {
    const locales = ["uz", "ru", "en"] as const;
    const helps = locales.map((locale) => helpText(locale));
    expect(new Set(helps).size).toBe(locales.length);
    for (const locale of locales) {
      expect(helpText(locale)).toContain("/invite");
      expect(roomText(locale, "AB12")).toContain("AB12");
      expect(inviteText(locale, "AB12", "https://t.me/x?startapp=room_AB12")).toContain(
        "https://t.me/x?startapp=room_AB12",
      );
      expect(unknownText(locale).length).toBeGreaterThan(5);
    }
  });

  it("rooms list reports the real count and each code", () => {
    const rooms = [
      { code: "AB12", players: 3, seats: 8 },
      { code: "CD34", players: 1, seats: 6 },
    ];
    const text = roomsText("en", rooms);
    expect(text).toContain("2");
    for (const room of rooms) {
      expect(text).toContain(room.code);
      expect(text).toContain(`${room.players}/${room.seats}`);
    }
  });

  it("empty room list has no room bullet", () => {
    const text = roomsText("ru", []);
    expect(text).not.toContain("•");
    expect(text).toContain("0");
  });

  it("brand line names Noir Arena and the three games in each locale", () => {
    for (const locale of ["uz", "ru", "en"] as const) {
      expect(welcomeText(locale)).toContain("Noir Arena");
      expect(gamesText(locale)).toContain("Noir Arena");
      expect(mafiaText(locale)).toContain("Mafia Noir");
      expect(arcadeText(locale)).toContain("Arcade");
    }
  });

  it("routes /mafia and /arcade to their own commands and buttons", () => {
    expect(parseCommand("/mafia")?.name).toBe("mafia");
    expect(parseCommand("/mafiya")?.name).toBe("mafia");
    expect(parseCommand("/arcade")?.name).toBe("arcade");
    expect(parseCommand("/arkada")?.name).toBe("arcade");
    for (const locale of ["uz", "ru", "en"] as const) {
      expect(helpText(locale)).toContain("/mafia");
      expect(helpText(locale)).toContain("/arcade");
    }
  });

  it("game shelf text names chess, mafia and the arcade in each locale", () => {
    expect(gamesText("uz")).toContain("Shaxmat");
    expect(gamesText("uz")).toContain("Arcade");
    expect(gamesText("uz")).toContain("Mafia Noir");
    expect(gamesText("uz")).not.toContain("2048");
    expect(gamesText("ru")).toContain("Шахматы");
    expect(gamesText("ru")).toContain("Arcade");
    expect(gamesText("en")).toContain("Chess");
    expect(gamesText("en")).toContain("Arcade");
    expect(gamesText("en")).not.toContain("Snake");
    for (const locale of ["uz", "ru", "en"] as const) {
      expect(chessText(locale)).toContain("♟");
      expect(helpText(locale)).toContain("/games");
    }
  });
});
