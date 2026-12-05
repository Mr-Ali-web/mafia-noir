"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GameFrame, GameOverlay, GamePanel } from "@/components/games/game-frame";
import { haptic } from "@/lib/telegram/webapp";

const SIZE = 16;
const GOAL = 12;
const START = [8 * SIZE + 8, 8 * SIZE + 7, 8 * SIZE + 6];

type Direction = "up" | "down" | "left" | "right";
type Status = "playing" | "lost" | "won";

const DELTAS: Record<Direction, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function nextHead(index: number, direction: Direction): number | null {
  const x = index % SIZE;
  const y = Math.floor(index / SIZE);
  const [dx, dy] = DELTAS[direction];
  const nx = x + dx;
  const ny = y + dy;
  if (nx < 0 || nx >= SIZE || ny < 0 || ny >= SIZE) return null;
  return ny * SIZE + nx;
}

function randomFood(snake: number[]): number {
  const free: number[] = [];
  for (let index = 0; index < SIZE * SIZE; index += 1) {
    if (!snake.includes(index)) free.push(index);
  }
  return free[Math.floor(Math.random() * free.length)] ?? 0;
}

export function GameSnake() {
  const router = useRouter();
  const [snake, setSnake] = useState<number[]>(START);
  const [food, setFood] = useState(8 * SIZE + 12);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [status, setStatus] = useState<Status>("playing");
  const direction = useRef<Direction>("right");
  const touch = useRef<{ x: number; y: number } | null>(null);
  const stateRef = useRef({ snake, food, score, status });

  useEffect(() => {
    stateRef.current = { snake, food, score, status };
  }, [snake, food, score, status]);

  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem("mafia-noir:snake:best") ?? 0);
      if (Number.isFinite(stored)) setBest(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const restart = useCallback(() => {
    setSnake(START);
    setFood(8 * SIZE + 12);
    setScore(0);
    setStatus("playing");
    direction.current = "right";
    haptic("light");
  }, []);

  const turn = useCallback((next: Direction) => {
    if (OPPOSITE[next] === direction.current) return;
    direction.current = next;
  }, []);

  useEffect(() => {
    if (status !== "playing") return;
    const speed = Math.max(78, 155 - score * 6);
    const timer = window.setInterval(() => {
      const current = stateRef.current;
      if (current.status !== "playing") return;
      const head = nextHead(current.snake[0], direction.current);
      if (head === null) {
        setStatus("lost");
        haptic("error");
        return;
      }
      const eating = head === current.food;
      const body = eating ? current.snake : current.snake.slice(0, -1);
      if (body.includes(head)) {
        setStatus("lost");
        haptic("error");
        return;
      }
      const grown = [head, ...body];
      setSnake(grown);
      if (eating) {
        const nextScore = current.score + 1;
        setScore(nextScore);
        haptic("light");
        if (nextScore >= GOAL) {
          setStatus("won");
          haptic("success");
        } else {
          setFood(randomFood(grown));
        }
        if (nextScore > best) {
          setBest(nextScore);
          try {
            localStorage.setItem("mafia-noir:snake:best", String(nextScore));
          } catch {
            /* ignore */
          }
        }
      }
    }, speed);
    return () => window.clearInterval(timer);
  }, [best, score, status]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const map: Record<string, Direction> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
        W: "up",
        S: "down",
        A: "left",
        D: "right",
      };
      const next = map[event.key];
      if (!next) return;
      event.preventDefault();
      turn(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn]);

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
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(dx > 0 ? "right" : "left");
    else turn(dy > 0 ? "down" : "up");
  };

  const foodX = food % SIZE;
  const foodY = Math.floor(food / SIZE);
  const head = snake[0];
  void foodX;
  void foodY;

  return (
    <GameFrame
      title="Ilon"
      tagline={`Olmalarni yeb o‘sing. ${GOAL} ta olma — g‘alaba, devor yoki o‘z dumingiz — mag‘lubiyat.`}
      hint="Strelkalar yoki W A S D; telefonda taxtada barmoq bilan suring yoki pastdagi tugmalardan foydalaning."
    >
      <GamePanel>
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Olma</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">
              {score}/{GOAL}
            </p>
          </div>
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Rekord</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">{best}</p>
          </div>
          <button type="button" onClick={restart} className="shelf-btn shelf-btn-ghost !min-h-[40px] !px-4 text-[13px]">
            Yangidan
          </button>
        </div>

        <div className="relative">
          <div
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            className="grid touch-none gap-px overflow-hidden rounded-[14px] bg-[#E7DFF7] p-1 select-none"
            style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}
            role="grid"
            aria-label="Ilon taxtasi"
          >
            {Array.from({ length: SIZE * SIZE }, (_, index) => {
              const isHead = index === head;
              const isBody = !isHead && snake.includes(index);
              const isFood = index === food;
              const x = index % SIZE;
              const y = Math.floor(index / SIZE);
              return (
                <div
                  key={index}
                  role="gridcell"
                  aria-label={
                    isHead ? "ilon boshi" : isBody ? "ilon tanasi" : isFood ? "olma" : `${x}-${y} bo‘sh`
                  }
                  className="aspect-square rounded-[3px]"
                  style={{
                    background:
                      snake.includes(index) || isFood
                        ? "transparent"
                        : (x + y) % 2 === 0
                          ? "#F4F0FE"
                          : "#EDE7FB",
                  }}
                >
                  {isFood ? (
                    <span className="flex h-full w-full items-center justify-center">
                      <span
                        className="block rounded-full"
                        style={{
                          width: "72%",
                          height: "72%",
                          background: "#EF4444",
                          boxShadow: "inset -1px -1px 0 rgba(0,0,0,0.18)",
                        }}
                      />
                    </span>
                  ) : isHead || isBody ? (
                    <span
                      className="block h-full w-full rounded-[3px]"
                      style={{ background: isHead ? "#0F5D2E" : "#3FBF62" }}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>

          {status === "lost" ? (
            <GameOverlay
              title="To‘qnashuv"
              detail={`${score} ta olma yedingiz. Rekord: ${best}.`}
              primaryLabel="Yana o‘ynash"
              onPrimary={restart}
              secondaryLabel="Javonga qaytish"
              onSecondary={() => router.push("/play")}
            />
          ) : null}
          {status === "won" ? (
            <GameOverlay
              title="G‘alaba!"
              detail={`${GOAL} ta olma — bu sizning eng uzun iloningiz.`}
              primaryLabel="Yana o‘ynash"
              onPrimary={restart}
              secondaryLabel="Javonga qaytish"
              onSecondary={() => router.push("/play")}
            />
          ) : null}
        </div>

        <div className="mx-auto mt-3 grid w-full max-w-[210px] grid-cols-3 gap-2" aria-label="Boshqaruv">
          <span />
          <button type="button" className="shelf-btn shelf-btn-ghost !min-h-[44px]" onClick={() => turn("up")} aria-label="Tepaga">
            ↑
          </button>
          <span />
          <button type="button" className="shelf-btn shelf-btn-ghost !min-h-[44px]" onClick={() => turn("left")} aria-label="Chapga">
            ←
          </button>
          <button type="button" className="shelf-btn shelf-btn-ghost !min-h-[44px]" onClick={() => turn("down")} aria-label="Pastga">
            ↓
          </button>
          <button type="button" className="shelf-btn shelf-btn-ghost !min-h-[44px]" onClick={() => turn("right")} aria-label="O‘ngga">
            →
          </button>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {score} ta olma yeyildi
        </p>
      </GamePanel>
    </GameFrame>
  );
}
