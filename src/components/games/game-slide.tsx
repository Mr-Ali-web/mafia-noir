"use client";

import { useCallback, useEffect, useState } from "react";
import { GameFrame, GameOverlay, GamePanel } from "@/components/games/game-frame";
import { canMove, isSolved, shuffled, slide, SLIDE_SIZE, solvedBoard, type SlideBoard } from "@/lib/games/slide";
import { haptic } from "@/lib/telegram/webapp";

function indexFromArrow(board: SlideBoard, key: string): number | null {
  const blank = board.indexOf(0);
  const row = Math.floor(blank / SLIDE_SIZE);
  const col = blank % SLIDE_SIZE;
  if (key === "ArrowUp") return row < SLIDE_SIZE - 1 ? (row + 1) * SLIDE_SIZE + col : null;
  if (key === "ArrowDown") return row > 0 ? (row - 1) * SLIDE_SIZE + col : null;
  if (key === "ArrowLeft") return col < SLIDE_SIZE - 1 ? row * SLIDE_SIZE + col + 1 : null;
  if (key === "ArrowRight") return col > 0 ? row * SLIDE_SIZE + col - 1 : null;
  return null;
}

export function GameSlide() {
  const [board, setBoard] = useState<SlideBoard>(() => solvedBoard());
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    setBoard(shuffled());
  }, []);

  const reset = useCallback(() => {
    setBoard(shuffled());
    setMoves(0);
    setStarted(false);
  }, []);

  const pressed = useCallback(
    (index: number) => {
      if (!canMove(board, index) || isSolved(board)) return;
      setBoard(slide(board, index));
      setMoves((value) => value + 1);
      setStarted(true);
      haptic("light");
    },
    [board],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = indexFromArrow(board, event.key);
      if (target === null) return;
      event.preventDefault();
      pressed(target);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [board, pressed]);

  const solved = started && isSolved(board);

  useEffect(() => {
    if (solved) haptic("success");
  }, [solved]);

  return (
    <GameFrame
      title="Sirpanish"
      tagline="1 dan 8 gacha raqamlarni tartibga soling. Bo‘sh katak yonidagi plitka sirpanadi."
      hint="Plitkani bosing yoki klaviaturada o‘q tugmalarini ishlating. Har plitka faqat bo‘sh katak yonidan siljiydi."
    >
      <GamePanel>
        <div className="flex items-center justify-between gap-2 pb-3">
          <span className="text-sm font-semibold tabular-nums">{moves} yurish</span>
          <button type="button" onClick={reset} className="shelf-btn shelf-btn-ghost px-3 py-1 text-xs">
            Aralashtirish
          </button>
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Sirpanish taxtasi">
            {board.map((tile, index) =>
              tile === 0 ? (
                <div key="blank" aria-hidden="true" className="aspect-square rounded-[14px] bg-[rgba(26,21,51,0.05)]" />
              ) : (
                <button
                  key={tile}
                  type="button"
                  onClick={() => pressed(index)}
                  aria-label={`${tile}-plitka`}
                  className="flex aspect-square items-center justify-center rounded-[14px] bg-white text-2xl font-semibold text-[var(--sh-text)] shadow-[0_2px_0_rgba(26,21,51,0.06)] transition-transform active:scale-[0.97]"
                >
                  {tile}
                </button>
              ),
            )}
          </div>

          {solved ? (
            <GameOverlay
              title="Tartibga tushdi"
              detail={`${moves} yurishda yechdingiz.`}
              primaryLabel="Yana o‘ynash"
              onPrimary={reset}
            />
          ) : null}
        </div>
      </GamePanel>
    </GameFrame>
  );
}
