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

const url = `${appUrl}/api/telegram/webhook`;
const body = {
  url,
  allowed_updates: ["message"],
  drop_pending_updates: true,
  ...(secret ? { secret_token: secret } : {}),
};

const response = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(body),
});
const result = await response.json();
console.log(JSON.stringify(result, null, 2));
process.exit(result.ok ? 0 : 1);
