"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GameFrame, GameOverlay, GamePanel } from "@/components/games/game-frame";
import { checkAnswer, makeQuestion, scoreFor, type Question } from "@/lib/games/math-sprint";
import { haptic } from "@/lib/telegram/webapp";

const DURATION = 45;
const FIRST: Question = { a: 7, b: 8, operator: "+", answer: 15 };

export function GameMathSprint() {
  const [question, setQuestion] = useState<Question>(FIRST);
  const [value, setValue] = useState("");
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [left, setLeft] = useState(DURATION);
  const [running, setRunning] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setLeft((seconds) => {
        if (seconds <= 1) {
          setRunning(false);
          haptic("success");
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const start = useCallback(() => {
    setQuestion(makeQuestion());
    setValue("");
    setCorrect(0);
    setWrong(0);
    setStreak(0);
    setBestStreak(0);
    setLeft(DURATION);
    setRunning(true);
    input.current?.focus();
  }, []);

  const submit = useCallback(() => {
    if (!running || value.trim() === "") return;
    const answer = Number(value);
    if (checkAnswer(question, answer)) {
      const nextStreak = streak + 1;
      setCorrect((count) => count + 1);
      setStreak(nextStreak);
      setBestStreak((best) => Math.max(best, nextStreak));
      haptic("light");
    } else {
      setWrong((count) => count + 1);
      setStreak(0);
      haptic("error");
    }
    setQuestion(makeQuestion());
    setValue("");
  }, [question, running, streak, value]);

  const finished = !running && left === 0;
  const score = scoreFor(correct, bestStreak);

  return (
    <GameFrame
      title="Tez hisob"
      tagline="45 soniya, cheksiz misollar. Qo‘shish, ayirish va ko‘paytirish — imkon qadar tez javob bering."
      hint="Javobni yozib Enter bosing. Ketma-ket to‘g‘ri javoblar qo‘shimcha ball beradi."
    >
      <GamePanel>
        <div className="flex items-center justify-between gap-2 pb-3">
          <span className="text-sm font-semibold tabular-nums">{left}s</span>
          <span className="text-sm text-[var(--sh-muted)]">
            To‘g‘ri <strong className="text-[var(--sh-text)] tabular-nums">{correct}</strong>
          </span>
          <span className="text-sm text-[var(--sh-muted)]">
            Ketma-ket <strong className="text-[var(--sh-text)] tabular-nums">{streak}</strong>
          </span>
        </div>

        <div className="relative">
          <div className="flex flex-col items-center gap-4 py-4">
            <p className="text-[clamp(2rem,9vw,3rem)] font-semibold tabular-nums tracking-[-0.03em]" aria-live="polite">
              {question.a} {question.operator} {question.b} = ?
            </p>
            <div className="flex w-full max-w-[280px] items-center gap-2">
              <input
                ref={input}
                value={value}
                onChange={(event) => setValue(event.target.value.replace(/[^\d-]/g, ""))}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submit();
                }}
                inputMode="numeric"
                autoComplete="off"
                aria-label="Javob"
                placeholder="Javob"
                disabled={!running}
                className="shelf-input h-12 flex-1 text-center text-xl font-semibold tabular-nums"
              />
              <button type="button" onClick={submit} disabled={!running} className="shelf-btn h-12 px-5">
                OK
              </button>
            </div>
            {wrong > 0 ? (
              <p className="text-xs text-[var(--sh-muted)]">Xato: {wrong}</p>
            ) : null}
            {!running && left > 0 ? (
              <button type="button" onClick={start} className="shelf-btn px-6">
                Boshlash
              </button>
            ) : null}
          </div>

          {finished ? (
            <GameOverlay
              title="Vaqt tugadi"
              detail={`${correct} to‘g‘ri, ${wrong} xato, ${score} ball.`}
              primaryLabel="Yana o‘ynash"
              onPrimary={start}
            />
          ) : null}
        </div>
      </GamePanel>
    </GameFrame>
  );
}
