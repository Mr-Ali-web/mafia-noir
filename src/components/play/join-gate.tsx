"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CharacterChoice } from "@/lib/game/characters";
import type { RoomView } from "@/lib/game/types";
import { joinRoom, loadProfile, saveProfile, saveSession, fetchRoom, type Credentials } from "@/lib/client/api";
import { CharacterPicker } from "@/components/play/character-picker";
import { Logo } from "@/components/site-chrome";
import { haptic, initTelegram, telegramInitData, telegramUserName } from "@/lib/telegram/webapp";

export function JoinGate({
  code,
  expired = false,
  onJoined,
}: {
  code: string;
  expired?: boolean;
  onJoined: (credentials: Credentials) => void;
}) {
  const [name, setName] = useState("");
  const [character, setCharacter] = useState<CharacterChoice>("random");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roomInfo, setRoomInfo] = useState<RoomView | null>(null);
  const [missing, setMissing] = useState(false);
  const initDataRef = useRef<string | undefined>(undefined);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const profile = loadProfile();
    if (profile) {
      setName((current) => current || profile.name);
      setCharacter(profile.character);
    }
    let active = true;
    void (async () => {
      const app = await initTelegram();
      if (!active) return;
      initDataRef.current = telegramInitData(app);
      const telegramName = telegramUserName(app);
      if (telegramName) setName((current) => current || telegramName);
    })();
    void fetchRoom(code, null)
      .then(({ state }) => {
        if (active) setRoomInfo(state);
      })
      .catch((err: unknown) => {
        if (active) {
          setMissing(err instanceof Error && /topilmadi|yopilgan/.test(err.message));
        }
      });
    nameRef.current?.focus({ preventScroll: true });
    return () => {
      active = false;
    };
  }, [code]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError("Ismingizni kiriting (kamida 2 belgi)");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const result = await joinRoom(code, {
        name: name.trim(),
        character,
        initData: initDataRef.current,
      });
      saveSession(result.credentials);
      saveProfile({ name: name.trim(), character });
      haptic("success");
      onJoined(result.credentials);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xonaga kirib bo‘lmadi");
      haptic("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main" className="min-h-svh">
      <div className="shell flex h-[72px] items-center justify-between">
        <Logo />
        <Link href="/play" className="text-xs text-muted hover:text-ivory">
          Qabulxona
        </Link>
      </div>
      <div className="shell flex min-h-[calc(100svh-72px)] items-start justify-center pb-16 pt-6 sm:items-center sm:pt-0">
        <div className="w-full max-w-[520px]">
          <div className="text-center">
            <span className="eyebrow justify-center">
              {expired ? "Sessiya yangilandi" : "Stolga taklif"}
            </span>
            <h1 className="display mt-4 text-[clamp(2.1rem,6vw,3rem)]">
              {expired ? "Qaytadan o‘tir" : "Xonaga kirish"}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {expired
                ? "Sessiyangiz yangilandi. Ismingizni tasdiqlang — stoldagi joyingiz saqlanadi."
                : "Ismingizni yozing va stoldagi personajni tanlang. Rol o‘yin boshlanganda beriladi."}
            </p>
          </div>

          <div className="card mt-6 p-5 sm:p-6">
            <div className="flex items-center justify-between rounded-xl border border-[rgba(245,240,232,0.12)] bg-[rgba(11,11,18,0.5)] px-4 py-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-dim">
                  Xona kodi
                </p>
                <p className="mt-0.5 font-mono text-lg tracking-[0.3em] text-ivory">{code}</p>
              </div>
              {roomInfo ? (
                <div className="text-right text-xs text-muted">
                  <p className="text-ivory">{roomInfo.players.length} o‘yinchi</p>
                  <p className="mt-0.5">
                    {roomInfo.phase === "lobby" ? "Qabulxona ochiq" : "O‘yin davom etmoqda"}
                  </p>
                </div>
              ) : (
                <div className="skeleton h-8 w-20" aria-hidden />
              )}
            </div>

            {missing ? (
              <div role="alert" className="mt-4 rounded-xl border border-[rgba(255,77,109,0.4)] bg-[rgba(255,77,109,0.08)] p-4 text-sm text-[#ffd9e0]">
                Bu kod bilan xona topilmadi. Kodni tekshiring yoki yangi xona oching.
              </div>
            ) : null}

            <form onSubmit={submit} className="mt-5 flex flex-col gap-4">
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted">Stoldagi isming</span>
                <input
                  ref={nameRef}
                  suppressHydrationWarning
                  className="field"
                  value={name}
                  onChange={(event) => setName(event.target.value.slice(0, 20))}
                  placeholder="Masalan: Vera"
                  maxLength={20}
                  required
                />
              </label>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted">Tashqi ko‘rinish (skin)</span>
                <CharacterPicker value={character} onChange={setCharacter} />
                <p className="text-[11px] leading-relaxed text-muted-dim">
                  Rolni tanlamaysiz — o‘yin boshlanganda tasodifiy rol beriladi.
                </p>
              </div>

              {error ? (
                <p role="alert" className="rounded-lg border border-[rgba(255,77,109,0.4)] bg-[rgba(255,77,109,0.08)] px-3 py-2 text-xs text-[#ffd9e0]">
                  {error}
                </p>
              ) : null}

              <button type="submit" className="btn btn-primary w-full" disabled={busy || missing}>
                {busy ? "Kirilmoqda…" : "Stolga o‘tirish"}
              </button>
            </form>
          </div>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted-dim">
            Telegramda ishlaydi · Rol va ovozlar faqat shu xonada qoladi
          </p>
        </div>
      </div>
    </main>
  );
}
