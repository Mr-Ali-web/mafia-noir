"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GameFrame, GameOverlay, GamePanel } from "@/components/games/game-frame";
import { haptic } from "@/lib/telegram/webapp";

const SYMBOLS = ["★", "♥", "♦", "♣", "♪", "☀", "☾", "⚡"];

interface Card {
  id: number;
  symbol: string;
}

function buildDeck(): Card[] {
  const deck = SYMBOLS.flatMap((symbol, index) => [
    { id: index * 2, symbol },
    { id: index * 2 + 1, symbol },
  ]);
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [deck[index], deck[swap]] = [deck[swap], deck[index]];
  }
  return deck;
}

const BEST_KEY = "mafia-noir:memory:best";

export function GameMemory() {
  const router = useRouter();
  const [deck, setDeck] = useState<Card[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const lock = useRef(false);
  const resetTimer = useRef<number | null>(null);

  const start = useCallback(() => {
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    lock.current = false;
    setDeck(buildDeck());
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setFinished(false);
  }, []);

  useEffect(() => {
    start();
    try {
      const stored = Number(localStorage.getItem(BEST_KEY));
      if (Number.isFinite(stored) && stored > 0) setBest(stored);
    } catch {
      /* ignore */
    }
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, [start]);

  const flip = (card: Card) => {
    if (lock.current || finished) return;
    if (flipped.includes(card.id) || matched.has(card.symbol)) return;
    if (flipped.length >= 2) return;
    const next = [...flipped, card.id];
    setFlipped(next);

    if (next.length === 2) {
      const [firstId, secondId] = next;
      const first = deck.find((entry) => entry.id === firstId);
      const second = deck.find((entry) => entry.id === secondId);
      setMoves((value) => value + 1);
      if (first && second && first.symbol === second.symbol) {
        haptic("light");
        resetTimer.current = window.setTimeout(() => {
          const nextMatched = new Set(matched);
          nextMatched.add(first.symbol);
          setMatched(nextMatched);
          setFlipped([]);
          if (nextMatched.size === SYMBOLS.length) {
            setFinished(true);
            haptic("success");
            setBest((current) => {
              const total = moves + 1;
              if (current !== null && total >= current) return current;
              try {
                localStorage.setItem(BEST_KEY, String(total));
              } catch {
                /* ignore */
              }
              return total;
            });
          }
        }, 320);
      } else {
        lock.current = true;
        resetTimer.current = window.setTimeout(() => {
          setFlipped([]);
          lock.current = false;
        }, 760);
      }
    }
  };

  return (
    <GameFrame
      title="Juftliklar"
      tagline="16 kartadan 8 juftlikni oching. Har ikki karta bir yurish — eng kam yurishda tugating."
      hint="Kartani bosing. Juftlik topilsa ochiq qoladi, aks holda yopiladi."
    >
      <GamePanel>
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Yurish</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">{moves}</p>
          </div>
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Topildi</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">{matched.size}/8</p>
          </div>
          <div className="rounded-[12px] border border-[var(--sh-line)] bg-white px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">Rekord</p>
            <p className="text-lg font-semibold tabular-nums leading-tight">{best ?? "—"}</p>
          </div>
          <button type="button" onClick={start} className="shelf-btn shelf-btn-ghost !min-h-[40px] !px-3.5 text-[13px]">
            Yangidan
          </button>
        </div>

        <div className="relative">
          <div className="grid grid-cols-4 gap-2" aria-label="Juftliklar taxtasi">
            {deck.length === 0
              ? Array.from({ length: 16 }, (_, index) => (
                  <div key={index} className="aspect-square animate-pulse rounded-[14px] bg-[#E7DFF7]" />
                ))
              : deck.map((card) => {
                  const open = flipped.includes(card.id) || matched.has(card.symbol);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => flip(card)}
                      aria-label={open ? `Karta: ${card.symbol}` : "Yopiq karta"}
                      aria-pressed={open}
                      className="mem-card aspect-square rounded-[14px] focus-visible:z-10"
                      data-flipped={open}
                    >
                      <span className="mem-inner">
                        <span
                          className="mem-face"
                          style={{
                            background: open ? "#ECE7FF" : "linear-gradient(150deg,#5B3DF5,#8A74F8)",
                            border: "1px solid #D7CEF4",
                            color: "#fff",
                            fontSize: 20,
                          }}
                        >
                          {open ? "" : "M"}
                        </span>
                        <span
                          className="mem-face mem-back"
                          style={{
                            color: matched.has(card.symbol) ? "#15803D" : "#1A1533",
                            fontSize: "clamp(22px, 7vw, 34px)",
                            background: matched.has(card.symbol) ? "#EAF8F0" : "#fff",
                          }}
                        >
                          {card.symbol}
                        </span>
                      </span>
                    </button>
                  );
                })}
          </div>

          {finished ? (
            <GameOverlay
              title="Barcha juftlik topildi"
              detail={`${moves} yurishda tugatdingiz${best !== null ? `. Rekord: ${best}.` : "."}`}
              primaryLabel="Yana o‘ynash"
              onPrimary={start}
              secondaryLabel="Javonga qaytish"
              onSecondary={() => router.push("/play")}
            />
          ) : null}
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {matched.size} ta juftlik topildi, {moves} yurish
        </p>
      </GamePanel>
    </GameFrame>
  );
}
