export interface TelegramSendInput {
  chatId: number | string;
  text: string;
  buttonText?: string;
  buttonUrl?: string;
  webApp?: boolean;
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

export function startKeyboard(input: {
  appUrl: string;
  webApp: boolean;
  roomCode?: string | null;
  buttonText?: string;
}) {
  const target = input.roomCode
    ? `${input.appUrl}/play?join=${encodeURIComponent(input.roomCode)}`
    : `${input.appUrl}/play`;
  const button = input.webApp
    ? { text: input.buttonText ?? "Xonaga kirish", web_app: { url: target } }
    : { text: input.buttonText ?? "Xonaga kirish", url: target };
  return { inline_keyboard: [[button]] };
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
  if (input.buttonUrl) {
    payload.reply_markup = {
      inline_keyboard: [
        [
          input.webApp
            ? { text: input.buttonText ?? "Xonaga kirish", web_app: { url: input.buttonUrl } }
            : { text: input.buttonText ?? "Xonaga kirish", url: input.buttonUrl },
        ],
      ],
    };
  }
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

export function welcomeText(firstName?: string): string {
  const greeting = firstName ? `Salom, ${escapeHtml(firstName)}.` : "Salom.";
  return [
    `🌒 <b>Mafia Noir</b>`,
    `<i>Har bir kecha — yangi hikoya.</i>`,
    "",
    `${greeting} Bu 3D mafiya sahnasi: xona och, personajni tanla, do‘stlaringni taklif qil.`,
    "",
    "• 5–10 o‘yinchi, rollar avtomatik taqsimlanadi",
    "• Kecha harakatlari va kunduzgi ovoz berish real vaqtda",
    "• Komissar, doktor, don va fuqarolar bir stolda",
    "",
    "Pastdagi tugma orqali xonaga kir.",
  ].join("\n");
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
