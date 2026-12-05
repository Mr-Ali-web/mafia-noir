"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GameFrame, GameOverlay, GamePanel } from "@/components/games/game-frame";
import { haptic } from "@/lib/telegram/webapp";

const ROUND_MS = 30_000;
const GOAL = 15;

type Status = "idle" | "playing" | "won" | "lost";

function randomSpot() {
  return {
    x: 8 + Math.random() * 76,
    y: 12 + Math.random() * 68,
  };
}

export function GameReaction() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_MS);
  const [spot, setSpot] = useState({ x: 50, y: 45 });
  const [best, setBest] = useState(0);
  const [round, setRound] = useState(0);
  const startedAt = useRef<number>(0);

  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem("mafia-noir:reaction:best") ?? 0);
      if (Number.isFinite(stored)) setBest(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const start = useCallback(() => {
    setStatus("playing");
    setScore(0);
    setMisses(0);
    setTimeLeft(ROUND_MS);
    setSpot(randomSpot());
    setRound((value) => value + 1);
    startedAt.current = Date.now();
    haptic("light");
  }, []);

  useEffect(() => {
    if (status !== "playing") return;
    const timer = window.setInterval(() => {
      const remaining = ROUND_MS - (Date.now() - startedAt.current);
      if (remaining <= 0) {
        setTimeLeft(0);
        setStatus("lost");
        return;
      }
      setTimeLeft(remaining);
    }, 100);
    return () => window.clearInterval(timer);
  }, [status]);

  const hit = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (status !== "playing") return;
    const next = score + 1;
    setScore(next);
    setSpot(randomSpot());
    haptic("light");
    if (next >= GOAL) {
      setStatus("won");
      haptic("success");
      setBest((current) => {
        if (next <= current) return current;
        try {
          localStorage.setItem("mafia-noir:reaction:best", String(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    }
  };

  const miss = () => {
    if (status !== "playing") return;
    setMisses((value) => value + 1);
    setScore((value) => Math.max(0, value - 1));
    startedAt.current -= 1500;
    haptic("error");
  };

  const seconds = Math.ceil(timeLeft / 1000);

  return (
    <GameFrame
      title="Nishon"
      tagline={`30 soniyada ${GOAL} ta nishonni bosing. Bo‘sh joyga bossangiz — 1.5 soniya jarima.`}
      hint="Nishonni bosing; klaviaturada Enter bilan ham boshlash mumkin. Telefonda barmoq bilan o‘ynaladi."
    >
      <GamePanel>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Hisob</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">
              {score}/{GOAL}
            </p>
          </div>
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Vaqt</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">{seconds}s</p>
          </div>
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Xato</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">{misses}</p>
          </div>
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Rekord</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">{best}</p>
          </div>
        </div>

        <div className="relative">
          <div
            onClick={miss}
            className="relative h-[340px] overflow-hidden rounded-[16px] border border-[var(--sh-line)] sm:h-[380px]"
            style={{
              background:
                "radial-gradient(120% 90% at 20% 0%, #FCE7F3, #F8F5FF 55%, #F4F1FB 100%)",
            }}
            aria-label="Nishon maydoni"
            role="application"
          >
            {status === "playing" ? (
              <button
                key={round}
                type="button"
                onClick={hit}
                className="target absolute flex items-center justify-center rounded-full text-white shadow-[0_10px_24px_-10px_rgba(219,39,119,0.8)] transition-transform active:scale-95"
                style={{
                  left: `${spot.x}%`,
                  top: `${spot.y}%`,
                  width: 64,
                  height: 64,
                  marginLeft: -32,
                  marginTop: -32,
                  background: "radial-gradient(circle at 35% 30%, #F472B6, #DB2777 70%)",
                  border: "2px solid rgba(255,255,255,0.8)",
                }}
                aria-label="Nishonni urish"
              >
                <span className="h-4 w-4 rounded-full bg-white/90" />
              </button>
            ) : null}

            {status === "idle" ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-sm text-[var(--sh-muted)]">
                  Tayyor bo‘lgach bosing — 30 soniya boshlanadi.
                </p>
                <button type="button" onClick={start} className="shelf-btn">
                  Boshlash
                </button>
              </div>
            ) : null}

            {status === "playing" && seconds <= 5 ? (
              <span className="absolute right-3 top-3 rounded-full bg-white/80 px-2 py-1 text-xs font-semibold text-[#9F1239] tabular-nums">
                {seconds}s
              </span>
            ) : null}
          </div>

          {status === "won" ? (
            <GameOverlay
              title="Nishonlar yakson"
              detail={`${GOAL} ta nishon ${((ROUND_MS - timeLeft) / 1000).toFixed(1)} soniyada. Xatolar: ${misses}.`}
              primaryLabel="Yana o‘ynash"
              onPrimary={start}
              secondaryLabel="Javonga qaytish"
              onSecondary={() => router.push("/play")}
            />
          ) : null}
          {status === "lost" ? (
            <GameOverlay
              title="Vaqt tugadi"
              detail={`Hisob: ${score}. Xatolar: ${misses}. Yana bir urinib ko‘ring.`}
              primaryLabel="Qayta boshlash"
              onPrimary={start}
              secondaryLabel="Javonga qaytish"
              onSecondary={() => router.push("/play")}
            />
          ) : null}
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          Hisob {score}, vaqt {seconds} soniya
        </p>
      </GamePanel>
    </GameFrame>
  );
}
