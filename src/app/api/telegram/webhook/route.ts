import type { NextRequest } from "next/server";
import { apiError, json } from "@/lib/http/api";
import { appBaseUrl, escapeHtml, sendTelegramMessage, welcomeText } from "@/lib/telegram/bot";

export const dynamic = "force-dynamic";

interface TelegramMessage {
  message_id: number;
  text?: string;
  chat: { id: number; type: string };
  from?: { first_name?: string; username?: string };
}

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
}

export async function GET() {
  return json({
    ok: true,
    configured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    secretProtected: Boolean(process.env.TELEGRAM_WEBHOOK_SECRET),
  });
}

export async function POST(request: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (secret && request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return json({ ok: false, error: "unauthorized" }, 401);
  }
  try {
    const update = (await request.json()) as TelegramUpdate;
    const message = update.message;
    if (!message?.text) return json({ ok: true });

    const base = appBaseUrl(request.url);
    const isPrivate = message.chat.type === "private";
    const text = message.text.trim();
    const [command, ...rest] = text.split(/\s+/);
    const commandName = command.replace(/^\//, "").split("@")[0].toLowerCase();
    const payload = rest[0] ?? "";
    const roomCode = payload.startsWith("room_") ? payload.slice(5).toUpperCase() : null;

    if (commandName === "start" || commandName === "play" || commandName === "yangi") {
      const reply = sendTelegramMessage({
        chatId: message.chat.id,
        text: welcomeText(message.from?.first_name),
        buttonUrl: `${base}/play${roomCode ? `?join=${encodeURIComponent(roomCode)}` : ""}`,
        buttonText: isPrivate ? "Xonaga kirish" : "Mini appni ochish",
        webApp: isPrivate && base.startsWith("https://"),
      });
      const ok = await reply;
      return json({ ok: true, delivered: ok });
    }

    if (commandName === "help" || commandName === "yordam") {
      await sendTelegramMessage({
        chatId: message.chat.id,
        text: [
          "<b>Buyruqlar</b>",
          "/start — mini appni ochish",
          "/play — xonaga kirish",
          "/room — joriy xona kodini yuborish",
          "",
          "O‘yin ichida: <i>Qabulxona</i> — xona ochish yoki kod bilan kirish.",
        ].join("\n"),
      });
      return json({ ok: true });
    }

    if (commandName === "room") {
      await sendTelegramMessage({
        chatId: message.chat.id,
        text: `Xona kodini <b>Qabulxona</b> ekranidan oling. Kod bilan kirish: ${escapeHtml(base)}/play`,
      });
      return json({ ok: true });
    }

    return json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
