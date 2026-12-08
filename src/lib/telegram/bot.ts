import { miniAppUrl } from "@/lib/telegram/messages";

export type InlineButton =
  | { text: string; url: string }
  | { text: string; web_app: { url: string } };

export interface InlineKeyboard {
  inline_keyboard: InlineButton[][];
}

export interface TelegramSendInput {
  chatId: number | string;
  text: string;
  markup?: InlineKeyboard;
}

export function appBaseUrl(requestUrl?: string): string {
  const configured = process.env.APP_URL ?? process.env.NEXT_PUBLIC_APP_URL;
  if (configured) return configured.replace(/\/$/, "");
  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      return "";
    }
  }
  return "";
}

export function urlButton(text: string, url: string): InlineButton {
  return { text, url };
}

export function webAppButton(text: string, url: string): InlineButton {
  return { text, web_app: { url } };
}

export function keyboard(rows: InlineButton[][]): InlineKeyboard {
  return { inline_keyboard: rows.filter((row) => row.length > 0) };
}

export interface StartKeyboardLabels {
  primary: string;
  mafia: string;
  chess: string;
  arcade: string;
  shelf: string;
}

export function startKeyboard(input: {
  appUrl: string;
  webApp: boolean;
  roomCode?: string | null;
  labels: StartKeyboardLabels;
}): InlineKeyboard {
  const root = input.appUrl.replace(/\/$/, "");
  const go = (label: string, target: string): InlineButton =>
    input.webApp ? webAppButton(label, target) : urlButton(label, target);

  if (input.roomCode) {
    return keyboard([
      [go(input.labels.primary, miniAppUrl(root, input.roomCode))],
      [go(input.labels.shelf, `${root}/play`)],
    ]);
  }

  return keyboard([
    [go(input.labels.primary, `${root}/play`)],
    [go(input.labels.mafia, `${root}/play/mafia`), go(input.labels.chess, `${root}/play/chess`)],
    [go(input.labels.arcade, `${root}/play/arcade`)],
  ]);
}

export async function sendTelegramMessage(
  input: TelegramSendInput,
  botToken: string | undefined = process.env.TELEGRAM_BOT_TOKEN,
): Promise<boolean> {
  if (!botToken) return false;
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const payload: Record<string, unknown> = {
    chat_id: input.chatId,
    text: input.text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
  };
  if (input.markup) payload.reply_markup = input.markup;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

let cachedUsername: string | null = null;

export async function sendTelegramPhoto(
  input: {
    chatId: number | string;
    photoUrl: string;
    caption: string;
    markup?: InlineKeyboard;
  },
  botToken: string | undefined = process.env.TELEGRAM_BOT_TOKEN,
): Promise<boolean> {
  if (!botToken) return false;
  const payload: Record<string, unknown> = {
    chat_id: input.chatId,
    photo: input.photoUrl,
    caption: input.caption,
    parse_mode: "HTML",
  };
  if (input.markup) payload.reply_markup = input.markup;
  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function getBotUsername(
  botToken: string | undefined = process.env.TELEGRAM_BOT_TOKEN,
): Promise<string | null> {
  if (cachedUsername) return cachedUsername;
  if (!botToken) return null;
  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/getMe`, {
      method: "GET",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { ok?: boolean; result?: { username?: string } };
    const username = body.result?.username;
    if (body.ok && username) {
      cachedUsername = username;
      return username;
    }
    return null;
  } catch {
    return null;
  }
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
