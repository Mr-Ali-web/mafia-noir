export interface TelegramWebApp {
  initData: string;
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name?: string;
      last_name?: string;
      username?: string;
      language_code?: string;
      photo_url?: string;
    };
    start_param?: string;
  };
  ready: () => void;
  expand: () => void;
  close: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  enableClosingConfirmation?: () => void;
  disableVerticalSwipes?: () => void;
  onEvent?: (event: string, handler: () => void) => void;
  offEvent?: (event: string, handler: () => void) => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy" | "rigid" | "soft") => void;
    notificationOccurred: (type: "error" | "success" | "warning") => void;
    selectionChanged: () => void;
  };
  BackButton?: {
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    onClick: (handler: () => void) => void;
    offClick: (handler: () => void) => void;
  };
  colorScheme?: "light" | "dark";
  themeParams?: Record<string, string>;
  viewportHeight?: number;
  platform?: string;
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
    TelegramWebviewProxy?: unknown;
  }
}

const SDK_SRC = "https://telegram.org/js/telegram-web-app.js";
let sdkPromise: Promise<TelegramWebApp | null> | null = null;

function isTelegramClient(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  return /Telegram/i.test(ua) || Boolean(window.TelegramWebviewProxy);
}

export function getTelegramApp(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  return window.Telegram?.WebApp ?? null;
}

export function ensureTelegramApp(): Promise<TelegramWebApp | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  const existing = getTelegramApp();
  if (existing) return Promise.resolve(existing);
  if (!isTelegramClient()) return Promise.resolve(null);
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SDK_SRC;
    script.async = true;
    script.onload = () => resolve(getTelegramApp());
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
    window.setTimeout(() => resolve(getTelegramApp()), 4000);
  });
  return sdkPromise;
}

export async function initTelegram(): Promise<TelegramWebApp | null> {
  const app = await ensureTelegramApp();
  if (!app) return null;
  try {
    app.ready();
    app.expand();
    app.setHeaderColor?.("#0B0B12");
    app.setBackgroundColor?.("#0B0B12");
    app.disableVerticalSwipes?.();
  } catch {
    // Older clients ignore these calls.
  }
  return app;
}

export function haptic(kind: "light" | "medium" | "success" | "error" | "select"): void {
  const app = getTelegramApp();
  const feedback = app?.HapticFeedback;
  if (!feedback) return;
  try {
    if (kind === "success" || kind === "error") feedback.notificationOccurred(kind);
    else if (kind === "select") feedback.selectionChanged();
    else feedback.impactOccurred(kind);
  } catch {
    // Haptics are optional.
  }
}

export function telegramUserName(app: TelegramWebApp | null): string | null {
  const first = app?.initDataUnsafe?.user?.first_name?.trim();
  return first ? first.slice(0, 20) : null;
}

export function telegramInitData(app: TelegramWebApp | null): string | undefined {
  const value = app?.initData;
  return value && value.length > 0 ? value : undefined;
}

export function shareLink(url: string, text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}
