"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  createChessRoom,
  fetchOpenChessRooms,
  joinChessRoom,
  saveChessSession,
} from "@/lib/client/chess-api";
import { loadProfile } from "@/lib/client/api";
import { BOT_LEVELS, type BotLevel } from "@/lib/chess/ai";
import { haptic, initTelegram, telegramInitData, telegramUserName } from "@/lib/telegram/webapp";

interface OpenRoom {
  code: string;
  host: string;
  createdAt: number;
}

function validateName(value: string): string | null {
  if (value.trim().length < 2) return "Ismingizni kiriting (kamida 2 belgi)";
  if (value.trim().length > 20) return "Ism 20 belgidan oshmasin";
  return null;
}

export function ChessHub() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [botLevel, setBotLevel] = useState<BotLevel | null>(null);
  const [joining, setJoining] = useState(false);
  const [rooms, setRooms] = useState<OpenRoom[]>([]);
  const initDataRef = useRef<string | undefined>(undefined);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const profile = loadProfile();
    if (profile?.name) setName(profile.name);
    let active = true;
    void (async () => {
      const app = await initTelegram();
      if (!active) return;
      initDataRef.current = telegramInitData(app);
      const telegramName = telegramUserName(app);
      if (telegramName) setName((current) => current || telegramName);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await fetchOpenChessRooms();
        if (active) setRooms(result.rooms);
      } catch {
        if (active) setRooms([]);
      }
    };
    void load();
    const timer = window.setInterval(load, 10_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    const nameError = validateName(name);
    if (nameError) {
      setError(nameError);
      return;
    }
    setError(null);
    setCreating(true);
    try {
      const result = await createChessRoom({
        name: name.trim(),
        initData: initDataRef.current,
      });
      saveChessSession(result.credentials);
      haptic("success");
      router.push(`/play/chess/${result.credentials.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Stol ochilmadi");
      haptic("error");
    } finally {
      setCreating(false);
    }
  };

  const handleBot = async (level: BotLevel) => {
    const nameError = validateName(name);
    if (nameError) {
      setError(nameError);
      nameRef.current?.focus();
      return;
    }
    setError(null);
    setBotLevel(level);
    try {
      const result = await createChessRoom({
        name: name.trim(),
        initData: initDataRef.current,
        botLevel: level,
      });
      saveChessSession(result.credentials);
      haptic("success");
      router.push(`/play/chess/${result.credentials.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bot bilan stol ochilmadi");
      haptic("error");
      setBotLevel(null);
    }
  };

  const handleJoin = async (event: React.FormEvent, joinCode?: string) => {
    event.preventDefault();
    const target = (joinCode ?? code).trim().toUpperCase();
    if (target.length < 5) {
      setError("5 belgili xona kodini kiriting");
      return;
    }
    const nameError = validateName(name);
    if (nameError) {
      setError(nameError);
      nameRef.current?.focus();
      return;
    }
    setError(null);
    setJoining(true);
    try {
      const result = await joinChessRoom(target, {
        name: name.trim(),
        initData: initDataRef.current,
      });
      saveChessSession(result.credentials);
      haptic("success");
      router.push(`/play/chess/${result.credentials.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Stolga kirilmadi");
      haptic("error");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="shelf">
      <header className="border-b border-[var(--sh-line)] bg-[rgba(11,11,18,0.94)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/play" className="flex items-center gap-2 text-sm font-medium text-[var(--sh-muted)] transition-colors hover:text-[var(--sh-text)]">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3 5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Javon
          </Link>
          <span className="text-[13px] font-semibold tracking-[0.14em] text-[var(--sh-text)]">SHAXMAT</span>
          <Link href="/play/mafia" className="text-sm font-medium text-[var(--sh-muted)] hover:text-[var(--sh-text)]">
            Mafia
          </Link>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-5xl px-4 pb-16 pt-10 sm:px-8 sm:pt-14">
        <div className="max-w-2xl">
          <p className="shelf-eyebrow">Sherik bilan · 2 o‘yinchi</p>
          <h1 className="section-title mt-4">Shaxmat stolini oching</h1>
          <p className="mt-4 max-w-[54ch] text-[15px] leading-relaxed text-[var(--sh-muted)]">
            Do‘stingiz bilan onlayn o‘ynang yoki hech kim kelmasa botga qarshi chiqing.
            Oq tomon sizda. Rokirovka, o‘tish va piyoda ko‘tarilishi to‘liq qo‘llanadi.
          </p>
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-6 rounded-[14px] border border-[#7F1D1D] bg-[#2A1113] px-4 py-3 text-sm font-medium text-[#FCA5A5]"
          >
            {error}
          </p>
        ) : null}

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <form onSubmit={handleCreate} className="shelf-soft p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">Yangi stol</h2>
            <p className="mt-1 text-sm text-[var(--sh-muted)]">
              Siz oq bo‘lasiz. Xona kodi darhol beriladi.
            </p>
            <label htmlFor="chess-name" className="mt-5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">
              Ismingiz
            </label>
            <input
              id="chess-name"
              ref={nameRef}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="shelf-input mt-2"
              placeholder="Masalan: Ali"
              maxLength={20}
              autoComplete="nickname"
            />
            <button type="submit" className="shelf-btn mt-4 w-full" disabled={creating}>
              {creating ? "Stol ochilmoqda…" : "Stol ochish"}
            </button>
          </form>

          <form onSubmit={(event) => handleJoin(event)} className="shelf-soft p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">Kod bilan kirish</h2>
            <p className="mt-1 text-sm text-[var(--sh-muted)]">
              Do‘stingiz yuborgan 5 belgili kodni kiriting.
            </p>
            <label htmlFor="chess-code" className="mt-5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--sh-muted)]">
              Xona kodi
            </label>
            <input
              id="chess-code"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5))}
              className="shelf-input mt-2 font-mono text-lg tracking-[0.35em] uppercase"
              placeholder="ABC12"
              maxLength={5}
              autoCapitalize="characters"
              inputMode="text"
            />
            <button type="submit" className="shelf-btn mt-4 w-full" disabled={joining || code.length < 5}>
              {joining ? "Kirilmoqda…" : "Stolga kirish"}
            </button>
          </form>
        </div>

        <section className="mt-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">Bot bilan o‘ynash</h2>
            <span className="text-xs text-[var(--sh-muted)]">Sherik kerak emas</span>
          </div>
          <p className="mt-1 text-sm text-[var(--sh-muted)]">
            Hech kim qo‘shilmasa ham o‘ynayverasiz. Kuchini o‘zingiz tanlang — yuqori
            daraja Magnus uslubidagi chuqur hisob va qurbonliklarni ko‘radi.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {BOT_LEVELS.map((level) => (
              <button
                key={level.id}
                type="button"
                onClick={() => void handleBot(level.id)}
                disabled={botLevel !== null || creating}
                className="shelf-soft flex min-h-[92px] flex-col items-start gap-1 px-4 py-3 text-left transition-colors hover:border-[var(--sh-accent)]"
              >
                <span className="text-sm font-semibold">{level.name}</span>
                <span className="text-xs leading-relaxed text-[var(--sh-muted)]">
                  {botLevel === level.id ? "Stol ochilmoqda…" : level.blurb}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">Ochiq stollar</h2>
            <span className="text-xs text-[var(--sh-muted)]">Har 10 soniyada yangilanadi</span>
          </div>
          <div className="shelf-scan mt-3">
            {rooms.length === 0 ? (
              <p className="shelf-soft px-4 py-5 text-sm text-[var(--sh-muted)]">
                Hozircha ochiq stol yo‘q. Birinchisini siz oching.
              </p>
            ) : (
              rooms.map((room) => (
                <div key={room.code} className="shelf-soft flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{room.host} kutmoqda</p>
                    <p className="font-mono text-xs tracking-[0.25em] text-[var(--sh-muted)]">{room.code}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(event) => void handleJoin(event, room.code)}
                    className="shelf-btn shelf-btn-ghost !min-h-[40px] !px-4 text-[13px]"
                    disabled={joining}
                  >
                    Qo‘shilish
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        <p className="mt-10 text-xs leading-relaxed text-[var(--sh-muted)]">
          Xona 4 soat yoki 2 soat harakatsizlikdan keyin yopiladi. Sessiya shu qurilmada
          saqlanadi — sahifani yangilasangiz ham o‘yinda qolasiz.
        </p>
      </main>
    </div>
  );
}
