import type { NextRequest } from "next/server";
import { json } from "@/lib/http/api";
import { listRooms } from "@/lib/rooms/store";
import { recordTelegramUser } from "@/lib/server/stats";
import {
  appBaseUrl,
  getBotUsername,
  keyboard,
  sendTelegramMessage,
  sendTelegramPhoto,
  startKeyboard,
  urlButton,
  webAppButton,
  type InlineButton,
} from "@/lib/telegram/bot";
import {
  arcadeText,
  chessText,
  copy,
  gamesText,
  helpText,
  inviteLink,
  inviteNeedText,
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
} from "@/lib/telegram/messages";

export const dynamic = "force-dynamic";

interface TelegramMessage {
  message_id: number;
  text?: string;
  chat: { id: number; type: string };
  from?: { id?: number; first_name?: string; username?: string; language_code?: string };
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

  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    return json({ ok: true, command: null, note: "invalid json" });
  }

  const message = update.message;
  if (!message?.text) return json({ ok: true, command: null });
  recordTelegramUser(message.from?.id);

  const base = appBaseUrl(request.url);
  const locale = resolveLocale(message.from?.language_code);
  const text = copy(locale);
  const isPrivate = message.chat.type === "private";
  const useWebApp = isPrivate && base.startsWith("https://");
  const button = (label: string, target: string): InlineButton =>
    useWebApp ? webAppButton(label, target) : urlButton(label, target);

  try {
    const parsed = parseCommand(message.text);
    if (!parsed) {
      if (!message.text.trim().startsWith("/")) return json({ ok: true, command: null });
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: unknownText(locale),
        markup: keyboard([[button(text.button, miniAppUrl(base))]]),
      });
      return json({ ok: true, command: "unknown", locale, delivered });
    }

    if (parsed.name === "help") {
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: helpText(locale),
      });
      return json({ ok: true, command: parsed.name, locale, delivered });
    }

    if (parsed.name === "games") {
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: gamesText(locale),
        markup: keyboard([
          [button(text.gamesButton, `${base}/play`)],
          [button(text.chessButton, `${base}/play/chess`)],
        ]),
      });
      return json({ ok: true, command: parsed.name, locale, delivered });
    }

    if (parsed.name === "chess") {
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: chessText(locale),
        markup: keyboard([
          [button(text.chessButton, `${base}/play/chess`)],
          [button(text.gamesButton, `${base}/play`)],
        ]),
      });
      return json({ ok: true, command: parsed.name, locale, delivered });
    }

    if (parsed.name === "mafia") {
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: mafiaText(locale),
        markup: keyboard([
          [button(text.mafiaButton, `${base}/play/mafia`)],
          [button(text.gamesButton, `${base}/play`)],
        ]),
      });
      return json({ ok: true, command: parsed.name, locale, delivered });
    }

    if (parsed.name === "arcade") {
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: arcadeText(locale),
        markup: keyboard([
          [button(text.arcadeButton, `${base}/play/arcade`)],
          [button(text.gamesButton, `${base}/play`)],
        ]),
      });
      return json({ ok: true, command: parsed.name, locale, delivered });
    }

    if (parsed.name === "rooms") {
      const open = listRooms(Date.now())
        .filter((room) => room.phase === "lobby")
        .slice(0, 5);
      const rows: InlineButton[][] = open.map((room) => [
        button(`${room.code} · ${room.players}/${room.seats}`, miniAppUrl(base, room.code)),
      ]);
      rows.push([button(text.button, miniAppUrl(base))]);
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: roomsText(locale, open),
        markup: keyboard(rows),
      });
      return json({
        ok: true,
        command: parsed.name,
        locale,
        rooms: open.map((room) => room.code),
        delivered,
      });
    }

    if (parsed.name === "invite") {
      const code = roomCodeFromPayload(parsed.payload);
      if (!code) {
        const delivered = await sendTelegramMessage({
          chatId: message.chat.id,
          text: inviteNeedText(locale),
        });
        return json({ ok: true, command: parsed.name, locale, delivered });
      }
      const username = await getBotUsername();
      const reply = username
        ? inviteText(locale, code, inviteLink(username, code))
        : roomText(locale, code);
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: reply,
        markup: keyboard([[button(text.button, miniAppUrl(base, code))]]),
      });
      return json({ ok: true, command: parsed.name, locale, code, delivered });
    }

    if (parsed.name === "room") {
      const code = roomCodeFromPayload(parsed.payload);
      const delivered = await sendTelegramMessage({
        chatId: message.chat.id,
        text: code ? roomText(locale, code) : text.roomsHint,
        markup: keyboard([[button(text.button, miniAppUrl(base, code))]]),
      });
      return json({ ok: true, command: parsed.name, locale, code, delivered });
    }

    const roomCode = roomCodeFromPayload(parsed.payload);
    const caption = welcomeText(locale, message.from?.first_name, roomCode);
    const markup = startKeyboard({
      appUrl: base,
      webApp: useWebApp,
      roomCode,
      labels: {
        primary: roomCode ? text.button : isPrivate ? text.startButton : text.groupButton,
        mafia: text.mafiaButton,
        chess: text.chessButton,
        arcade: text.arcadeButton,
        shelf: text.gamesButton,
      },
    });
    const chatId = message.chat.id;
    const bannerUrl = base ? `${base.replace(/\/$/, "")}/brand/start-banner.png` : "";
    const sendText = () => sendTelegramMessage({ chatId, text: caption, markup });
    const delivered =
      bannerUrl && caption.length <= 1024
        ? (await sendTelegramPhoto({ chatId, photoUrl: bannerUrl, caption, markup })) ||
          (await sendText())
        : await sendText();
    return json({ ok: true, command: parsed.name, locale, code: roomCode, delivered });
  } catch (error) {
    console.error("telegram webhook failed", error);
    return json({ ok: true, command: null, error: "handled" });
  }
}
