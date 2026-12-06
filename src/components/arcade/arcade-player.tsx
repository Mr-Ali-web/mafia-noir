"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ArcadeGame } from "@/lib/arcade/catalog";
import { buildArcadeEvent, trackArcadeEvent } from "@/lib/arcade/analytics";
import { haptic, ensureTelegramApp, type TelegramWebApp } from "@/lib/telegram/webapp";

const LOAD_TIMEOUT_MS = 20_000;

export function ArcadePlayer({ game }: { game: ArcadeGame }) {
  const router = useRouter();
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const openedAt = useRef(0);
  const loaded = useRef(false);
  const finished = useRef(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const trackFinish = useCallback(
    (name: "arcade.finish" | "arcade.error") => {
      if (finished.current) return;
      finished.current = true;
      const channel = typeof window !== "undefined" && window.Telegram?.WebApp ? "telegram" : "web";
      trackArcadeEvent(
        buildArcadeEvent(name, game, channel, Date.now(), (Date.now() - openedAt.current) / 1000),
      );
    },
    [game],
  );

  useEffect(() => {
    const channel = window.Telegram?.WebApp ? "telegram" : "web";
    openedAt.current = Date.now();
    trackArcadeEvent(buildArcadeEvent("arcade.open", game, channel));

    const timer = window.setTimeout(() => {
      if (loaded.current) return;
      setStatus("error");
      trackFinish("arcade.error");
    }, LOAD_TIMEOUT_MS);

    return () => {
      window.clearTimeout(timer);
      if (loaded.current) trackFinish("arcade.finish");
    };
  }, [game, trackFinish]);

  useEffect(() => {
    let app: TelegramWebApp | null = null;
    let handler: (() => void) | null = null;

    void ensureTelegramApp().then((telegram) => {
      if (!telegram?.BackButton) return;
      app = telegram;
      handler = () => {
        haptic("light");
        router.push("/play/arcade");
      };
      try {
        telegram.BackButton.show();
        telegram.BackButton.onClick(handler);
      } catch {
        // Older clients ignore BackButton.
      }
    });

    return () => {
      if (!app?.BackButton || !handler) return;
      try {
        app.BackButton.offClick(handler);
        app.BackButton.hide();
      } catch {
        // Ignore teardown failures.
      }
    };
  }, [router]);

  const reload = () => {
    haptic("light");
    loaded.current = false;
    setStatus("loading");
    if (frameRef.current) frameRef.current.src = game.src;
  };

  const goFullscreen = () => {
    haptic("light");
    const frame = frameRef.current;
    if (!frame) return;
    try {
      if (document.fullscreenElement) {
        void document.exitFullscreen();
      } else {
        void frame.requestFullscreen();
      }
    } catch {
      // Fullscreen can be blocked inside the Telegram webview; the page still scrolls.
    }
  };

  return (
    <div className="arcade-player">
      <header className="arcade-player__bar">
        <Link
          href="/play/arcade"
          className="arcade-player__back"
          onClick={() => haptic("light")}
          aria-label="Arcade ro‘yxatiga qaytish"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M13 8H4M7.5 3.5 3 8l4.5 4.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold">{game.title}</p>
          <p className="text-[12px] uppercase tracking-[0.14em] text-[var(--sh-muted)]">
            {game.category}
          </p>
        </div>
        <button type="button" className="arcade-player__action" onClick={reload}>
          Qayta
        </button>
        <button type="button" className="arcade-player__action" onClick={goFullscreen}>
          To‘liq ekran
        </button>
      </header>

      <div
        id="main"
        className="arcade-player__stage"
        role="main"
        aria-label={`${game.title} o‘yin maydoni`}
      >
        <h1 className="sr-only">{game.title}</h1>
        <iframe
          ref={frameRef}
          title={`${game.title} — arcade o‘yin`}
          src={game.src}
          className="arcade-player__frame"
          allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write; encrypted-media"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-pointer-lock allow-orientation-lock allow-modals"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => {
            loaded.current = true;
            setStatus((current) => (current === "loading" ? "ready" : current));
          }}
          onError={() => {
            setStatus("error");
            trackFinish("arcade.error");
          }}
        />

        {status === "loading" ? (
          <div className="arcade-player__overlay" role="status">
            <span className="arcade-player__spinner" aria-hidden="true" />
            <p className="text-sm font-medium">O‘yin yuklanmoqda…</p>
          </div>
        ) : null}

        {status === "error" ? (
          <div className="arcade-player__overlay arcade-player__overlay--error" role="alert">
            <p className="text-base font-semibold">O‘yin ochilmadi</p>
            <p className="mt-2 max-w-[34ch] text-sm text-[var(--sh-muted)]">
              Ulanish uzildi yoki distribyutor serveri javob bermayapti. Qayta urinish yoki
              boshqa o‘yinni tanlash mumkin.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" className="shelf-btn" onClick={reload}>
                Qayta urinish
              </button>
              <Link href="/play/arcade" className="shelf-btn shelf-btn-ghost">
                Ro‘yxatga qaytish
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
