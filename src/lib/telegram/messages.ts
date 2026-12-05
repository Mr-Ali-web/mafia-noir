export type BotLocale = "uz" | "ru" | "en";

export function resolveLocale(languageCode?: string | null): BotLocale {
  const code = (languageCode ?? "").toLowerCase();
  if (code.startsWith("uz")) return "uz";
  if (code.startsWith("ru") || code.startsWith("uk") || code.startsWith("kk") || code.startsWith("be")) {
    return "ru";
  }
  if (code.startsWith("en")) return "en";
  return "uz";
}

export interface ParsedCommand {
  name: string;
  payload: string;
  addressed: boolean;
}

const ALIASES: Record<string, string> = {
  start: "start",
  boshlash: "start",
  play: "play",
  oyna: "play",
  oyin: "play",
  rooms: "rooms",
  xonalar: "rooms",
  room: "room",
  xona: "room",
  invite: "invite",
  taklif: "invite",
  help: "help",
  yordam: "help",
};

export function parseCommand(text: string): ParsedCommand | null {
  const trimmed = text.trim();
  if (!trimmed.startsWith("/")) return null;
  const [head, ...rest] = trimmed.split(/\s+/);
  const [rawName, mention] = head.slice(1).split("@");
  const name = ALIASES[rawName.toLowerCase()];
  if (!name) return null;
  return { name, payload: (rest[0] ?? "").trim(), addressed: Boolean(mention) };
}

export function roomCodeFromPayload(payload: string): string | null {
  const value = payload.trim().replace(/^room_/i, "");
  const code = value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
  return code.length >= 4 ? code : null;
}

export function miniAppUrl(base: string, code?: string | null): string {
  const root = base.replace(/\/$/, "");
  return code ? `${root}/play?join=${encodeURIComponent(code)}` : `${root}/play`;
}

export function inviteLink(botUsername: string, code: string): string {
  return `https://t.me/${botUsername}?startapp=room_${code.toUpperCase()}`;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const COPY = {
  uz: {
    button: "Xonaga kirish",
    groupButton: "Mini appni ochish",
    welcomeTitle: "🌒 <b>Mafia Noir</b>\n<i>Har bir kecha — yangi hikoya.</i>",
    welcomeBody:
      "Bu 3D mafiya sahnasi: xona och, personajni tanla, do‘stlaringni taklif qil.\n\n• 5–10 o‘yinchi, rollar avtomatik taqsimlanadi\n• Kecha harakatlari va kunduzgi ovoz berish real vaqtda\n• Komissar, doktor, don va fuqarolar bir stolda",
    greeting: (name: string) => (name ? `Salom, ${escapeHtml(name)}.` : "Salom."),
    invited: (code: string) => `Seni <b>${escapeHtml(code)}</b> xonasiga taklif qilishdi. Tugmani bos.`,
    help: [
      "<b>Buyruqlar</b>",
      "/start — mini appni ochish",
      "/play — xona ochish yoki kod bilan kirish",
      "/rooms — ochiq xonalar ro‘yxati",
      "/invite KOD — do‘stni taklif qilish havolasi",
      "/help — yordam",
      "",
      "O‘yin ichida: <i>Qabulxona</i> — xona ochish yoki kod bilan kirish.",
    ].join("\n"),
    roomsTitle: (count: number) => `🟢 <b>Ochiq xonalar</b> — ${count}`,
    roomsEmpty: "Hozircha ochiq xona yo‘q. Birinchisini sen och.",
    roomsHint: "Kod bilan kirish uchun /play dan foydalan.",
    roomLine: (code: string, players: number, seats: number) =>
      `<b>${escapeHtml(code)}</b> — ${players}/${seats}`,
    room: (code: string) =>
      `Xona kodi: <b>${escapeHtml(code)}</b>\nKodni do‘stlaringga yubor yoki /invite ${escapeHtml(code)} bilan havola ol.`,
    invite: (code: string, link: string) =>
      `Do‘stingni <b>${escapeHtml(code)}</b> xonasiga taklif qil:\n<code>${escapeHtml(link)}</code>\n\nHavolani bosganda mini app to‘g‘ridan-to‘g‘ri shu xonaga kiradi.`,
    inviteNeed: "Kod kerak: /invite A1B2C",
    unknown: "Buyruqni tanimadim. /help ni ko‘r.",
  },
  ru: {
    button: "Войти в комнату",
    groupButton: "Открыть mini app",
    welcomeTitle: "🌒 <b>Mafia Noir</b>\n<i>Каждая ночь — новая история.</i>",
    welcomeBody:
      "Это 3D-сцена мафии: создай комнату, выбери персонажа, позови друзей.\n\n• 5–10 игроков, роли раздаются автоматически\n• Ночные действия и дневное голосование в реальном времени\n• Комиссар, доктор, дон и мирные за одним столом",
    greeting: (name: string) => (name ? `Привет, ${escapeHtml(name)}.` : "Привет."),
    invited: (code: string) => `Тебя пригласили в комнату <b>${escapeHtml(code)}</b>. Нажми кнопку.`,
    help: [
      "<b>Команды</b>",
      "/start — открыть mini app",
      "/play — создать комнату или войти по коду",
      "/rooms — список открытых комнат",
      "/invite КОД — ссылка-приглашение для друга",
      "/help — помощь",
    ].join("\n"),
    roomsTitle: (count: number) => `🟢 <b>Открытые комнаты</b> — ${count}`,
    roomsEmpty: "Открытых комнат нет. Открой первую.",
    roomsHint: "Чтобы войти по коду, используй /play.",
    roomLine: (code: string, players: number, seats: number) =>
      `<b>${escapeHtml(code)}</b> — ${players}/${seats}`,
    room: (code: string) =>
      `Код комнаты: <b>${escapeHtml(code)}</b>\nОтправь его друзьям или возьми ссылку: /invite ${escapeHtml(code)}.`,
    invite: (code: string, link: string) =>
      `Пригласи друга в комнату <b>${escapeHtml(code)}</b>:\n<code>${escapeHtml(link)}</code>\n\nПо ссылке mini app сразу откроет эту комнату.`,
    inviteNeed: "Нужен код: /invite A1B2C",
    unknown: "Не понял команду. Смотри /help.",
  },
  en: {
    button: "Enter the room",
    groupButton: "Open mini app",
    welcomeTitle: "🌒 <b>Mafia Noir</b>\n<i>Every night is a new story.</i>",
    welcomeBody:
      "A 3D mafia stage: open a room, pick a character, invite your friends.\n\n• 5–10 players, roles dealt automatically\n• Night actions and daytime voting in real time\n• Commissioner, doctor, don and citizens at one table",
    greeting: (name: string) => (name ? `Hi, ${escapeHtml(name)}.` : "Hi."),
    invited: (code: string) => `You were invited to room <b>${escapeHtml(code)}</b>. Tap the button.`,
    help: [
      "<b>Commands</b>",
      "/start — open the mini app",
      "/play — create a room or join by code",
      "/rooms — list open rooms",
      "/invite CODE — invite link for a friend",
      "/help — help",
    ].join("\n"),
    roomsTitle: (count: number) => `🟢 <b>Open rooms</b> — ${count}`,
    roomsEmpty: "No open rooms yet. Open the first one.",
    roomsHint: "To join by code, use /play.",
    roomLine: (code: string, players: number, seats: number) =>
      `<b>${escapeHtml(code)}</b> — ${players}/${seats}`,
    room: (code: string) =>
      `Room code: <b>${escapeHtml(code)}</b>\nSend it to friends or get a link: /invite ${escapeHtml(code)}.`,
    invite: (code: string, link: string) =>
      `Invite a friend to room <b>${escapeHtml(code)}</b>:\n<code>${escapeHtml(link)}</code>\n\nThe link opens the mini app straight into this room.`,
    inviteNeed: "A code is needed: /invite A1B2C",
    unknown: "Unknown command. See /help.",
  },
} as const;

export function copy(locale: BotLocale) {
  return COPY[locale];
}

export function welcomeText(locale: BotLocale, firstName?: string, roomCode?: string | null): string {
  const text = COPY[locale];
  const parts = [text.welcomeTitle, "", text.greeting(firstName ?? ""), text.welcomeBody];
  if (roomCode) parts.push("", text.invited(roomCode));
  return parts.join("\n");
}

export function helpText(locale: BotLocale): string {
  return COPY[locale].help;
}

export function unknownText(locale: BotLocale): string {
  return COPY[locale].unknown;
}

export interface RoomLine {
  code: string;
  players: number;
  seats: number;
}

export function roomsText(locale: BotLocale, rooms: RoomLine[]): string {
  const text = COPY[locale];
  if (rooms.length === 0) return `${text.roomsTitle(0)}\n\n${text.roomsEmpty}`;
  const lines = rooms.map((room) => `• ${text.roomLine(room.code, room.players, room.seats)}`);
  return [text.roomsTitle(rooms.length), "", ...lines, "", text.roomsHint].join("\n");
}

export function roomText(locale: BotLocale, code: string): string {
  return COPY[locale].room(code);
}

export function inviteText(locale: BotLocale, code: string, link: string): string {
  return COPY[locale].invite(code, link);
}

export function inviteNeedText(locale: BotLocale): string {
  return COPY[locale].inviteNeed;
}
