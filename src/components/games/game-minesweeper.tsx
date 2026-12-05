"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, GameOverlay, GamePanel } from "@/components/games/game-frame";
import {
  createBoard,
  flagsLeft,
  isWon,
  mineCounts,
  reveal,
  toggleFlag,
  type MineBoard,
} from "@/lib/games/minesweeper";
import { haptic } from "@/lib/telegram/webapp";

const SIZE = 9;
const MINES = 10;

const NUMBER_COLOR = [
  "",
  "text-[#3b6ef5]",
  "text-[#12864a]",
  "text-[#d1342f]",
  "text-[#5b3df5]",
  "text-[#a14b00]",
  "text-[#0f8b8d]",
  "text-[#1a1533]",
  "text-[#7a6f8f]",
];

export function GameMinesweeper() {
  const [board, setBoard] = useState<MineBoard>(() => createBoard(SIZE, 0));
  const [started, setStarted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [flagMode, setFlagMode] = useState(false);
  const longPress = useRef<ReturnType<typeof setTimeout> | null>(null);

  const won = started && isWon(board);
  const lost = board.exploded;
  const finished = won || lost;

  useEffect(() => {
    if (!started || finished) return;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [started, finished]);

  const reset = useCallback(() => {
    setBoard(createBoard(SIZE, 0));
    setStarted(false);
    setSeconds(0);
    setFlagMode(false);
  }, []);

  const press = useCallback(
    (index: number) => {
      if (finished || board.open[index]) return;
      const current = started ? board : createBoard(SIZE, MINES, index);
      if (!started) {
        setStarted(true);
        setSeconds(0);
      }
      const next = flagMode ? toggleFlag(current, index) : reveal(current, index);
      if (next.exploded) haptic("error");
      else if (isWon(next)) haptic("success");
      else haptic("light");
      setBoard(next);
    },
    [board, finished, flagMode, started],
  );

  const clearLongPress = () => {
    if (longPress.current) {
      clearTimeout(longPress.current);
      longPress.current = null;
    }
  };

  const counts = mineCounts(board);

  return (
    <GameFrame
      title="Mina maydoni"
      tagline="10 mina 81 katakda yashiringan. Raqamlar qo‘shni minalar sonini aytadi."
      hint="Katakni ochish uchun bosing. Bayroq qo‘yish uchun uzoq bosing, o‘ng tugma yoki ⚑ rejimini yoqing."
    >
      <GamePanel>
        <div className="flex items-center justify-between gap-2 pb-3">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums">
            <span className="text-[var(--sh-accent)]">◈</span> {started ? flagsLeft(board) : MINES}
          </span>
          <span className="text-sm font-semibold tabular-nums">{seconds}s</span>
          <button
            type="button"
            onClick={() => setFlagMode((value) => !value)}
            aria-pressed={flagMode}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
              flagMode
                ? "border-[var(--sh-accent)] bg-[var(--sh-accent)] text-white"
                : "border-[var(--sh-line)] text-[var(--sh-muted)]"
            }`}
          >
            ⚑ Bayroq
          </button>
          <button type="button" onClick={reset} className="shelf-btn shelf-btn-ghost px-3 py-1 text-xs">
            Yangi
          </button>
        </div>

        <div className="relative">
          <div
            className="grid gap-[3px]"
            style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}
            role="group"
            aria-label="Mina maydoni"
          >
            {board.mine.map((isMine, index) => {
              const open = board.open[index];
              const count = counts[index];
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => press(index)}
                  onContextMenu={(event) => {
                    event.preventDefault();
                    if (!finished) setBoard(toggleFlag(board, index));
                  }}
                  onPointerDown={() => {
                    clearLongPress();
                    longPress.current = setTimeout(() => {
                      if (!finished) {
                        setBoard((value) => toggleFlag(value, index));
                        haptic("light");
                      }
                    }, 420);
                  }}
                  onPointerUp={clearLongPress}
                  onPointerLeave={clearLongPress}
                  disabled={open || finished}
                  aria-label={
                    open
                      ? isMine
                        ? "Mina"
                        : `Ochiq katak, ${count}`
                      : board.flag[index]
                        ? "Bayroq"
                        : "Yopiq katak"
                  }
                  className={`flex aspect-square items-center justify-center rounded-[7px] text-[13px] font-bold leading-none transition-colors sm:text-sm ${
                    open
                      ? isMine
                        ? "bg-[#ffd9d6] text-[#d1342f]"
                        : "bg-white text-[var(--sh-text)]"
                      : "bg-[var(--sh-accent-soft,#e9e4fd)] hover:bg-[#ded6fb]"
                  } ${open && !isMine ? NUMBER_COLOR[count] ?? "" : ""}`}
                >
                  {open ? (isMine ? "✹" : count > 0 ? count : "") : board.flag[index] ? "⚑" : ""}
                </button>
              );
            })}
          </div>

          {finished ? (
            <GameOverlay
              title={won ? "Maydon tozalandi" : "Mina portladi"}
              detail={won ? `${seconds} soniyada 10 minani topdingiz.` : "Bayroq rejimi bilan ehtiyot bo‘lib oching."}
              primaryLabel="Yana o‘ynash"
              onPrimary={reset}
            />
          ) : null}
        </div>
      </GamePanel>
    </GameFrame>
  );
}
