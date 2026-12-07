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
  games: "games",
  oyinlar: "games",
  javon: "games",
  mafia: "mafia",
  mafiya: "mafia",
  arcade: "arcade",
  arkada: "arcade",
  chess: "chess",
  shaxmat: "chess",
  shahmat: "chess",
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
    startButton: "Javonni ochish",
    welcomeTitle: "🌒 <b>Noir Arena</b>\n<i>Uch o‘yin. Bir sahna.</i>",
    welcomeBody:
      "<b>Noir Arena</b> — do‘stlaring bilan o‘ynaydigan 3D sahna.\n\n🎭 <b>Mafia Noir</b> — 5–10 kishi, yashirin rollar, kecha va kunduz\n♟ <b>Shaxmat</b> — sheriging bilan, kod bilan\n🕹 <b>Arcade</b> — 20+ onlayn o‘yin, bir bosishda\n\nJavondan o‘yinni tanla yoki pastdagi tugma bilan stol och.",
    greeting: (name: string) => (name ? `Salom, ${escapeHtml(name)}.` : "Salom."),
    invited: (code: string) => `Seni <b>${escapeHtml(code)}</b> xonasiga taklif qilishdi. Tugmani bos.`,
    help: [
      "<b>Buyruqlar</b>",
      "/start — Noir Arena va o‘yinlar javoni",
      "/games — javon: Mafia, Shaxmat, Arcade",
      "/mafia — Mafia Noir stoli",
      "/shaxmat — sherik bilan shaxmat",
      "/arcade — onlayn arcade o‘yinlari",
      "/play — Mafia xonasi ochish yoki kod bilan kirish",
      "/rooms — ochiq xonalar ro‘yxati",
      "/invite KOD — do‘stni taklif qilish havolasi",
      "/help — yordam",
    ].join("\n"),
    gamesTitle: "🎲 <b>Noir Arena javoni</b> — 3 o‘yin",
    gamesBody: [
      "🎭 <b>Mafia Noir</b> — 5–10 kishi, rollar avtomatik taqsimlanadi",
      "♟ <b>Shaxmat</b> — kod bilan, sheriging bilan ikki kishi",
      "🕹 <b>Arcade</b> — 20+ onlayn o‘yin: jangovar, mantiqiy, poyga, sport va .io",
      "",
      "Mafia va shaxmat uchun stol ochib, kodni do‘stingizga yuboring.",
    ].join("\n"),
    gamesButton: "Javonni ochish",
    mafiaButton: "Mafia stoli",
    chessButton: "Shaxmat stoli",
    arcadeButton: "Arcade o‘yinlari",
    mafiaText:
      "🎭 <b>Mafia Noir</b>\nXona oching yoki kod bilan qo‘shiling: 5–10 o‘yinchi. Rolni tanlamaysiz — o‘yin boshlanishida komissar, doktor, don yoki fuqaro roli tasodifiy beriladi. Kecha harakatlari va kunduzgi ovoz berish 3D stolda.",
    chessText:
      "♟ <b>Shaxmat</b>\nStol oching yoki do‘stingiz yuborgan kod bilan qo‘shiling. Sherik kelmasa bot bilan o‘ynang — Boshlang‘ichdan Grandmagistrgacha, Magnus uslubidagi taktika bilan. Oq tomon — stol egasida, qora — mehmonda.",
    arcadeText:
      "🕹 <b>Arcade</b>\n20+ litsenziyalangan onlayn o‘yin: jangovar, mantiqiy, poyga, sport va .io. Javondan tanlang — o‘yin shu sahifada ochiladi.",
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
    startButton: "Открыть полку",
    welcomeTitle: "🌒 <b>Noir Arena</b>\n<i>Три игры. Одна сцена.</i>",
    welcomeBody:
      "<b>Noir Arena</b> — 3D-сцена, где играешь с друзьями.\n\n🎭 <b>Mafia Noir</b> — 5–10 игроков, скрытые роли, ночь и день\n♟ <b>Шахматы</b> — вдвоём с другом, по коду\n🕹 <b>Arcade</b> — 20+ онлайн-игр в один клик\n\nВыбери игру на полке или открой стол кнопкой ниже.",
    greeting: (name: string) => (name ? `Привет, ${escapeHtml(name)}.` : "Привет."),
    invited: (code: string) => `Тебя пригласили в комнату <b>${escapeHtml(code)}</b>. Нажми кнопку.`,
    help: [
      "<b>Команды</b>",
      "/start — Noir Arena и полка игр",
      "/games — полка: Mafia, шахматы, Arcade",
      "/mafia — стол Mafia Noir",
      "/shaxmat — шахматы с другом",
      "/arcade — онлайн-аркада",
      "/play — создать комнату мафии или войти по коду",
      "/rooms — список открытых комнат",
      "/invite КОД — ссылка-приглашение для друга",
      "/help — помощь",
    ].join("\n"),
    gamesTitle: "🎲 <b>Полка Noir Arena</b> — 3 игры",
    gamesBody: [
      "🎭 <b>Mafia Noir</b> — 5–10 игроков, роли раздаются автоматически",
      "♟ <b>Шахматы</b> — вдвоём, по коду",
      "🕹 <b>Arcade</b> — 20+ онлайн-игр: экшн, логика, гонки, спорт и .io",
      "",
      "Для мафии и шахмат создай стол и отправь код другу.",
    ].join("\n"),
    gamesButton: "Открыть полку",
    mafiaButton: "Стол мафии",
    chessButton: "Шахматный стол",
    arcadeButton: "Игры Arcade",
    mafiaText:
      "🎭 <b>Mafia Noir</b>\nСоздай комнату или войди по коду: 5–10 игроков. Роль не выбирается — комиссар, доктор, дон или мирный выдаётся случайно в начале партии. Ночные действия и дневное голосование на 3D-столе.",
    chessText:
      "♟ <b>Шахматы</b>\nСоздай стол или войди по коду друга. Если соперника нет — играй с ботом: от новичка до гроссмейстера с тактикой в стиле Магнуса. Белые — у хозяина стола, чёрные — у гостя.",
    arcadeText:
      "🕹 <b>Arcade</b>\n20+ лицензионных онлайн-игр: экшн, логика, гонки, спорт и .io. Выбери на полке — игра откроется на этой странице.",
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
    startButton: "Open the shelf",
    welcomeTitle: "🌒 <b>Noir Arena</b>\n<i>Three games. One stage.</i>",
    welcomeBody:
      "<b>Noir Arena</b> — a 3D stage you play with friends.\n\n🎭 <b>Mafia Noir</b> — 5–10 players, hidden roles, night and day\n♟ <b>Chess</b> — two players with a friend, by code\n🕹 <b>Arcade</b> — 20+ online games in one tap\n\nPick a game from the shelf or open a table with the button below.",
    greeting: (name: string) => (name ? `Hi, ${escapeHtml(name)}.` : "Hi."),
    invited: (code: string) => `You were invited to room <b>${escapeHtml(code)}</b>. Tap the button.`,
    help: [
      "<b>Commands</b>",
      "/start — Noir Arena and the game shelf",
      "/games — shelf: mafia, chess, arcade",
      "/mafia — a Mafia Noir table",
      "/shaxmat — chess with a friend",
      "/arcade — online arcade games",
      "/play — open a mafia room or join by code",
      "/rooms — list open rooms",
      "/invite CODE — invite link for a friend",
      "/help — help",
    ].join("\n"),
    gamesTitle: "🎲 <b>Noir Arena shelf</b> — 3 games",
    gamesBody: [
      "🎭 <b>Mafia Noir</b> — 5–10 players, roles dealt automatically",
      "♟ <b>Chess</b> — two players, by code",
      "🕹 <b>Arcade</b> — 20+ online games: action, puzzles, racing, sports and .io",
      "",
      "For mafia and chess, open a table and send the code to your friend.",
    ].join("\n"),
    gamesButton: "Open the shelf",
    mafiaButton: "Mafia table",
    chessButton: "Chess table",
    arcadeButton: "Arcade games",
    mafiaText:
      "🎭 <b>Mafia Noir</b>\nOpen a room or join by code: 5–10 players. You do not pick a role — commissioner, doctor, don or citizen is dealt at random when the game starts. Night actions and daytime voting on a 3D table.",
    chessText:
      "♟ <b>Chess</b>\nOpen a table or join with a friend’s code. If nobody joins, play the bot — from beginner to grandmaster with Magnus-style tactics. White is the host, black is the guest.",
    arcadeText:
      "🕹 <b>Arcade</b>\n20+ licensed online games: action, puzzles, racing, sports and .io. Pick one on the shelf — it opens right on this page.",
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

export function gamesText(locale: BotLocale): string {
  const text = COPY[locale];
  return `${text.gamesTitle}\n\n${text.gamesBody}`;
}

export function mafiaText(locale: BotLocale): string {
  return COPY[locale].mafiaText;
}

export function chessText(locale: BotLocale): string {
  return COPY[locale].chessText;
}

export function arcadeText(locale: BotLocale): string {
  return COPY[locale].arcadeText;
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
