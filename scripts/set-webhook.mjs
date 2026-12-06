#!/usr/bin/env node
const token = process.env.TELEGRAM_BOT_TOKEN;
const appUrl = (process.env.APP_URL ?? "").replace(/\/$/, "");
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;

if (!token) {
  console.error("TELEGRAM_BOT_TOKEN yo‘q. .env.local ga qo‘shing.");
  process.exit(1);
}
if (!appUrl.startsWith("https://")) {
  console.error("APP_URL https:// bilan boshlanishi kerak (Telegram talabi).");
  process.exit(1);
}

async function call(method, payload) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  console.log(`${method}: ${result.ok ? "ok" : JSON.stringify(result)}`);
  return result.ok;
}

const name = "Noir Arena";

const about = {
  uz: {
    short: "Mafia, shaxmat va arcade — do‘stlaring bilan bir sahnada.",
    description:
      "Noir Arena — do‘stlaring bilan o‘ynaydigan 3D mini app.\n\n🎭 Mafia Noir — 5–10 kishi, yashirin rollar\n♟ Shaxmat — kod bilan, sheriging bilan\n🕹 Arcade — 20+ onlayn o‘yin\n\nStol och, kodni ulash, o‘yna.",
  },
  ru: {
    short: "Мафия, шахматы и аркада — на одной сцене с друзьями.",
    description:
      "Noir Arena — 3D mini app для игры с друзьями.\n\n🎭 Mafia Noir — 5–10 игроков, скрытые роли\n♟ Шахматы — вдвоём, по коду\n🕹 Arcade — 20+ онлайн-игр\n\nСоздай стол, поделись кодом, играй.",
  },
  en: {
    short: "Mafia, chess and arcade — one stage with your friends.",
    description:
      "Noir Arena — a 3D mini app you play with friends.\n\n🎭 Mafia Noir — 5–10 players, hidden roles\n♟ Chess — two players, by code\n🕹 Arcade — 20+ online games\n\nOpen a table, share the code, play.",
  },
};

const commands = {
  uz: [
    { command: "start", description: "Noir Arena — javonni ochish" },
    { command: "games", description: "Javon: Mafia, Shaxmat, Arcade" },
    { command: "mafia", description: "Mafia Noir stoli" },
    { command: "shaxmat", description: "Sherik bilan shaxmat" },
    { command: "arcade", description: "20+ onlayn arcade o‘yini" },
    { command: "play", description: "Xona ochish yoki kod bilan kirish" },
    { command: "rooms", description: "Ochiq xonalar ro‘yxati" },
    { command: "invite", description: "Do‘stni xonaga taklif qilish" },
    { command: "help", description: "Yordam" },
  ],
  ru: [
    { command: "start", description: "Noir Arena — открыть полку" },
    { command: "games", description: "Полка: Mafia, шахматы, Arcade" },
    { command: "mafia", description: "Стол Mafia Noir" },
    { command: "shaxmat", description: "Шахматы с другом" },
    { command: "arcade", description: "20+ онлайн-игр аркады" },
    { command: "play", description: "Создать комнату или войти по коду" },
    { command: "rooms", description: "Список открытых комнат" },
    { command: "invite", description: "Пригласить друга в комнату" },
    { command: "help", description: "Помощь" },
  ],
  en: [
    { command: "start", description: "Noir Arena — open the shelf" },
    { command: "games", description: "Shelf: mafia, chess, arcade" },
    { command: "mafia", description: "A Mafia Noir table" },
    { command: "shaxmat", description: "Chess with a friend" },
    { command: "arcade", description: "20+ online arcade games" },
    { command: "play", description: "Create a room or join by code" },
    { command: "rooms", description: "List open rooms" },
    { command: "invite", description: "Invite a friend to a room" },
    { command: "help", description: "Help" },
  ],
};

const results = [];

if (secret) {
  results.push(
    await call("setWebhook", {
      url: `${appUrl}/api/telegram/webhook`,
      allowed_updates: ["message"],
      secret_token: secret,
    }),
  );
} else {
  console.log("setWebhook: skipped (TELEGRAM_WEBHOOK_SECRET yo‘q — mavjud webhook tegilmaydi)");
}

results.push(await call("setMyName", { name }));

for (const [languageCode, text] of Object.entries(about)) {
  results.push(await call("setMyShortDescription", { short_description: text.short, language_code: languageCode }));
  results.push(await call("setMyDescription", { description: text.description, language_code: languageCode }));
}

results.push(await call("setMyShortDescription", { short_description: about.uz.short }));
results.push(await call("setMyDescription", { description: about.uz.description }));

results.push(await call("setMyCommands", { commands: commands.uz }));

for (const [languageCode, list] of Object.entries(commands)) {
  results.push(await call("setMyCommands", { commands: list, language_code: languageCode }));
}

results.push(
  await call("setChatMenuButton", {
    menu_button: {
      type: "web_app",
      text: name,
      web_app: { url: `${appUrl}/play` },
    },
  }),
);

process.exit(results.every(Boolean) ? 0 : 1);
