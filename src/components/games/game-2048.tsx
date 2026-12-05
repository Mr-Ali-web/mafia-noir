"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GameFrame, GameOverlay, GamePanel } from "@/components/games/game-frame";
import {
  canMove,
  emptyGrid,
  hasWon,
  move,
  spawnTile,
  startGrid,
  type Direction,
  type Grid,
} from "@/lib/games/2048";
import { haptic } from "@/lib/telegram/webapp";

const TILE_STYLES: Record<number, { background: string; color: string }> = {
  0: { background: "rgba(255,255,255,0.55)", color: "transparent" },
  2: { background: "#F6E3C8", color: "#6B4510" },
  4: { background: "#F1D2A7", color: "#6B4510" },
  8: { background: "#EDBE79", color: "#4A2E04" },
  16: { background: "#E8A33D", color: "#fff" },
  32: { background: "#D97706", color: "#fff" },
  64: { background: "#C2620A", color: "#fff" },
  128: { background: "#B45309", color: "#fff" },
  256: { background: "#9A3412", color: "#fff" },
  512: { background: "#7C2D12", color: "#fff" },
  1024: { background: "#5B3DF5", color: "#fff" },
  2048: { background: "#1A1533", color: "#fff" },
};

function bestKey() {
  return "mafia-noir:2048:best";
}

export function Game2048() {
  const router = useRouter();
  const [grid, setGrid] = useState<Grid>(() => emptyGrid());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [status, setStatus] = useState<"playing" | "won" | "lost" | "won-continue">("playing");
  const [pulse, setPulse] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setGrid(startGrid());
    const stored = Number(localStorage.getItem(bestKey()) ?? 0);
    if (Number.isFinite(stored)) setBest(stored);
  }, []);

  const commitScore = useCallback((next: number) => {
    setScore(next);
    setBest((current) => {
      if (next <= current) return current;
      try {
        localStorage.setItem(bestKey(), String(next));
      } catch {
        /* ignore */
      }
      return next;
    });
    setPulse((value) => value + 1);
  }, []);

  const restart = () => {
    setGrid(startGrid());
    setScore(0);
    setStatus("playing");
    haptic("light");
  };

  const play = useCallback(
    (direction: Direction) => {
      if (status === "won" || status === "lost") return;
      const result = move(grid, direction);
      if (!result.moved) return;
      const next = spawnTile(result.grid);
      setGrid(next);
      commitScore(score + result.score);
      if (hasWon(next) && status === "playing") {
        setStatus("won");
        haptic("success");
      } else if (!canMove(next)) {
        setStatus("lost");
        haptic("error");
      }
    },
    [commitScore, grid, score, status],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const map: Record<string, Direction> = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down",
        a: "left",
        d: "right",
        w: "up",
        s: "down",
        A: "left",
        D: "right",
        W: "up",
        S: "down",
      };
      const direction = map[event.key];
      if (!direction) return;
      event.preventDefault();
      play(direction);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [play]);

  const onTouchStart = (event: React.TouchEvent) => {
    const point = event.touches[0];
    touch.current = { x: point.clientX, y: point.clientY };
  };

  const onTouchEnd = (event: React.TouchEvent) => {
    if (!touch.current) return;
    const point = event.changedTouches[0];
    const dx = point.clientX - touch.current.x;
    const dy = point.clientY - touch.current.y;
    touch.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) play(dx > 0 ? "right" : "left");
    else play(dy > 0 ? "down" : "up");
  };

  return (
    <GameFrame
      title="2048"
      tagline="Bir xil sonlarni qo‘shing. Har yurishdan keyin yangi katak paydo bo‘ladi — 2048 ga yeting."
      hint="Klaviatura strelkalari yoki W A S D, telefonda esa barmoq bilan suring."
    >
      <GamePanel>
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">
              Ball
            </p>
            <p key={pulse} className="text-lg font-semibold tabular-nums leading-tight">
              {score}
            </p>
          </div>
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">
              Rekord
            </p>
            <p className="text-lg font-semibold tabular-nums leading-tight">{best}</p>
          </div>
          <button
            type="button"
            onClick={restart}
            className="shelf-btn shelf-btn-ghost !min-h-[40px] !px-4 text-[13px]"
          >
            Yangidan
          </button>
        </div>

        <div className="relative">
          <div
            ref={boardRef}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            className="grid touch-none grid-cols-4 gap-2 rounded-[16px] bg-[#E7DFF7] p-2 select-none"
            aria-label="2048 taxtasi"
          >
            {grid.map((value, index) => {
              const style = TILE_STYLES[value] ?? TILE_STYLES[2048];
              return (
                <div
                  key={index}
                  className="flex aspect-square items-center justify-center rounded-[10px] font-semibold tabular-nums transition-colors duration-150"
                  style={{
                    background: style.background,
                    color: style.color,
                    fontSize: value >= 1000 ? "clamp(15px,4.4vw,26px)" : "clamp(18px,5.4vw,30px)",
                  }}
                >
                  {value === 0 ? "" : value}
                </div>
              );
            })}
          </div>

          {status === "won" ? (
            <GameOverlay
              title="2048! G‘alaba"
              detail="Siz asosiy maqsadga yetdingiz. Yana davom etib, kattaroq katakni sinab ko‘ring."
              primaryLabel="Davom etish"
              onPrimary={() => setStatus("won-continue")}
              secondaryLabel="Yangidan boshlash"
              onSecondary={restart}
            />
          ) : null}
          {status === "lost" ? (
            <GameOverlay
              title="Yurish qolmadi"
              detail={`Ball: ${score}. Rekord: ${best}.`}
              primaryLabel="Yana o‘ynash"
              onPrimary={restart}
              secondaryLabel="Javonga qaytish"
              onSecondary={() => router.push("/play")}
            />
          ) : null}
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          Ball {score}, rekord {best}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-2 sm:hidden" aria-label="Boshqaruv">
          <span />
          <button type="button" className="shelf-btn shelf-btn-ghost !min-h-[44px]" onClick={() => play("up")} aria-label="Tepaga">
            ↑
          </button>
          <span />
          <button type="button" className="shelf-btn shelf-btn-ghost !min-h-[44px]" onClick={() => play("left")} aria-label="Chapga">
            ←
          </button>
          <button type="button" className="shelf-btn shelf-btn-ghost !min-h-[44px]" onClick={() => play("down")} aria-label="Pastga">
            ↓
          </button>
          <button type="button" className="shelf-btn shelf-btn-ghost !min-h-[44px]" onClick={() => play("right")} aria-label="O‘ngga">
            →
          </button>
        </div>
      </GamePanel>
    </GameFrame>
  );
}
