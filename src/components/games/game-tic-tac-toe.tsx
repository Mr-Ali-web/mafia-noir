"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GameFrame, GameOverlay, GamePanel } from "@/components/games/game-frame";
import {
  chooseBotMove,
  emptyBoard,
  isFull,
  winner,
  type Board,
  type Mark,
} from "@/lib/games/tic-tac-toe";
import { haptic } from "@/lib/telegram/webapp";

type Mode = "bot" | "friend";

export function GameTicTacToe() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("bot");
  const [board, setBoard] = useState<Board>(() => emptyBoard());
  const [tally, setTally] = useState({ x: 0, o: 0, draw: 0 });
  const [dismissed, setDismissed] = useState(false);
  const scored = useRef(false);

  const result = winner(board);
  const full = isFull(board);
  const finished = Boolean(result) || full;
  const turn: Mark = board.filter(Boolean).length % 2 === 0 ? "X" : "O";

  const restart = () => {
    setBoard(emptyBoard());
    setDismissed(false);
    scored.current = false;
    haptic("light");
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setBoard(emptyBoard());
    setTally({ x: 0, o: 0, draw: 0 });
    setDismissed(false);
    scored.current = false;
  };

  const place = (index: number) => {
    if (finished || board[index]) return;
    if (mode === "bot" && turn !== "X") return;
    const next = board.slice();
    next[index] = turn;
    setBoard(next);
    haptic("light");
  };

  useEffect(() => {
    if (!finished || scored.current) return;
    scored.current = true;
    if (result) {
      setTally((current) => ({
        ...current,
        x: result.mark === "X" ? current.x + 1 : current.x,
        o: result.mark === "O" ? current.o + 1 : current.o,
      }));
      haptic(result.mark === "X" || mode === "friend" ? "success" : "error");
    } else {
      setTally((current) => ({ ...current, draw: current.draw + 1 }));
    }
  }, [finished, mode, result]);

  useEffect(() => {
    if (finished || mode !== "bot" || turn !== "O") return;
    const timer = window.setTimeout(() => {
      const move = chooseBotMove(board, "O");
      if (move === null) return;
      setBoard((current) => {
        if (current[move] || winner(current)) return current;
        const next = current.slice();
        next[move] = "O";
        return next;
      });
    }, 380);
    return () => window.clearTimeout(timer);
  }, [board, finished, mode, turn]);

  const label = (mark: Mark) => (mark === "X" ? "X" : "O");

  return (
    <GameFrame
      title="X va O"
      tagline="Botga qarshi o‘ynang — u xato qilmaydi — yoki bitta qurilmada do‘stingiz bilan navbat oling."
      hint="Katakni bosing. Bot rejimida siz X, bot esa O bo‘lib o‘ynaydi."
    >
      <GamePanel>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div className="inline-flex rounded-full border border-[var(--sh-line)] bg-white p-1" role="tablist" aria-label="O‘yin rejimi">
            {(
              [
                { id: "bot" as Mode, label: "Bot bilan" },
                { id: "friend" as Mode, label: "Do‘st bilan" },
              ]
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={mode === option.id}
                onClick={() => switchMode(option.id)}
                className="min-h-[36px] rounded-full px-3.5 text-[13px] font-semibold transition-colors"
                style={{
                  background: mode === option.id ? "var(--sh-accent)" : "transparent",
                  color: mode === option.id ? "#fff" : "var(--sh-muted)",
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={restart} className="shelf-btn shelf-btn-ghost !min-h-[40px] !px-4 text-[13px]">
            Yangidan
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pb-3 text-xs font-medium text-[var(--sh-muted)]">
          <span>
            {mode === "bot" ? "Siz" : "X"}: <strong className="text-[var(--sh-text)] tabular-nums">{tally.x}</strong>
          </span>
          <span>
            Durang: <strong className="text-[var(--sh-text)] tabular-nums">{tally.draw}</strong>
          </span>
          <span>
            {mode === "bot" ? "Bot" : "O"}: <strong className="text-[var(--sh-text)] tabular-nums">{tally.o}</strong>
          </span>
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="X va O taxtasi">
            {board.map((cell, index) => {
              const inLine = result?.line.includes(index) ?? false;
              const disabled = Boolean(cell) || finished || (mode === "bot" && turn !== "X");
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => place(index)}
                  disabled={disabled}
                  data-win={inLine}
                  aria-label={`${index + 1}-katak${cell ? `, ${cell}` : ""}`}
                  className="xo-cell text-[clamp(30px,9vw,48px)] disabled:cursor-default"
                  style={{
                    color: cell === "X" ? "#5B3DF5" : cell === "O" ? "#0F9E93" : undefined,
                    opacity: disabled && !cell ? 0.65 : 1,
                  }}
                >
                  {cell ? label(cell) : ""}
                </button>
              );
            })}
          </div>

          {finished && !dismissed ? (
            <GameOverlay
              title={result ? (result.mark === "X" ? "X yutdi" : "O yutdi") : "Durang"}
              detail={
                mode === "bot"
                  ? result?.mark === "X"
                    ? "Siz botni yutdingiz — bu oson emas."
                    : result?.mark === "O"
                      ? "Bot yutdi. Yana urinib ko‘ring."
                      : "Botni durangga olib keldingiz."
                  : "Natija hisobga yozildi."
              }
              primaryLabel="Yana o‘ynash"
              onPrimary={restart}
              secondaryLabel="Javonga qaytish"
              onSecondary={() => router.push("/play")}
            />
          ) : null}
        </div>

        <p className="mt-3 text-center text-xs text-[var(--sh-muted)]" aria-live="polite">
          {finished
            ? result
              ? `${result.mark} g‘alaba qozondi`
              : "Durang"
            : mode === "bot"
              ? turn === "X"
                ? "Sizning navbatingiz (X)"
                : "Bot o‘ylamoqda…"
              : `${turn} navbati`}
        </p>
      </GamePanel>
    </GameFrame>
  );
}
