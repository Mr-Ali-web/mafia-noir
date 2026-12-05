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

const commands = {
  uz: [
    { command: "start", description: "Mini appni ochish" },
    { command: "games", description: "O‘yinlar javoni — 10 ta o‘yin" },
    { command: "shaxmat", description: "Sherik bilan shaxmat" },
    { command: "play", description: "Xona ochish yoki kod bilan kirish" },
    { command: "rooms", description: "Ochiq xonalar ro‘yxati" },
    { command: "invite", description: "Do‘stni xonaga taklif qilish" },
    { command: "help", description: "Yordam" },
  ],
  ru: [
    { command: "start", description: "Открыть mini app" },
    { command: "games", description: "Полка игр — 7 игр" },
    { command: "shaxmat", description: "Шахматы с другом" },
    { command: "play", description: "Создать комнату или войти по коду" },
    { command: "rooms", description: "Список открытых комнат" },
    { command: "invite", description: "Пригласить друга в комнату" },
    { command: "help", description: "Помощь" },
  ],
  en: [
    { command: "start", description: "Open the mini app" },
    { command: "games", description: "Game shelf — 7 games" },
    { command: "shaxmat", description: "Chess with a friend" },
    { command: "play", description: "Create a room or join by code" },
    { command: "rooms", description: "List open rooms" },
    { command: "invite", description: "Invite a friend to a room" },
    { command: "help", description: "Help" },
  ],
};

const webhookOk = await call("setWebhook", {
  url: `${appUrl}/api/telegram/webhook`,
  allowed_updates: ["message"],
  drop_pending_updates: true,
  ...(secret ? { secret_token: secret } : {}),
});

const commandsOk = await call("setMyCommands", { commands: commands.uz });

for (const [languageCode, list] of Object.entries(commands)) {
  await call("setMyCommands", { commands: list, language_code: languageCode });
}

const menuOk = await call("setChatMenuButton", {
  menu_button: {
    type: "web_app",
    text: "Mafia Noir",
    web_app: { url: `${appUrl}/play` },
  },
});

process.exit(webhookOk && commandsOk && menuOk ? 0 : 1);
