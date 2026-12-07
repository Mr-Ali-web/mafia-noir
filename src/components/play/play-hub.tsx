"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { CharacterChoice } from "@/lib/game/characters";
import { createRoom, joinRoom, loadProfile, saveProfile, saveSession } from "@/lib/client/api";
import { CharacterPicker } from "@/components/play/character-picker";
import { SiteHeader } from "@/components/site-chrome";
import { haptic, initTelegram, telegramInitData, telegramUserName } from "@/lib/telegram/webapp";
import { roomCodeFromPayload } from "@/lib/telegram/messages";

const TEMPOS = [
  { id: "tez", label: "Tez — kecha 45s, kun 90s", night: 45, day: 90, vote: 30 },
  { id: "klassik", label: "Klassik — kecha 60s, kun 120s", night: 60, day: 120, vote: 45 },
  { id: "chuqur", label: "Chuqur — kecha 90s, kun 180s", night: 90, day: 180, vote: 60 },
] as const;

export function PlayHub({ initialCode }: { initialCode: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [character, setCharacter] = useState<CharacterChoice>("random");
  const [seats, setSeats] = useState(8);
  const [tempo, setTempo] = useState<(typeof TEMPOS)[number]["id"]>("klassik");
  const [code, setCode] = useState(initialCode.slice(0, 5));
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const initDataRef = useRef<string | undefined>(undefined);
  const joinCardRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const profile = loadProfile();
    if (profile) {
      setName(profile.name);
      setCharacter(profile.character);
    }
    let active = true;
    void (async () => {
      const app = await initTelegram();
      if (!active) return;
      initDataRef.current = telegramInitData(app);
      const telegramName = telegramUserName(app);
      if (telegramName) {
        setName((current) => current || telegramName);
      }
      const deepCode = roomCodeFromPayload(app?.initDataUnsafe?.start_param ?? "");
      if (deepCode) {
        setCode(deepCode);
        joinCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialCode) {
      joinCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 500);
    }
  }, [initialCode]);

  const validateName = (value: string): string | null => {
    if (value.trim().length < 2) return "Ismingizni kiriting (kamida 2 belgi)";
    if (value.trim().length > 20) return "Ism 20 belgidan oshmasin";
    return null;
  };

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
      const tempoConfig = TEMPOS.find((item) => item.id === tempo) ?? TEMPOS[1];
      const result = await createRoom({
        name: name.trim(),
        character,
        settings: {
          seats,
          nightSeconds: tempoConfig.night,
          daySeconds: tempoConfig.day,
          voteSeconds: tempoConfig.vote,
        },
        initData: initDataRef.current,
      });
      saveSession(result.credentials);
      saveProfile({ name: name.trim(), character });
      haptic("success");
      router.push(`/play/${result.credentials.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xona ochilmadi");
      haptic("error");
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (event: React.FormEvent) => {
    event.preventDefault();
    const nameError = validateName(name);
    if (nameError) {
      setError(nameError);
      return;
    }
    if (code.trim().length < 5) {
      setError("5 belgili xona kodini kiriting");
      return;
    }
    setError(null);
    setJoining(true);
    try {
      const result = await joinRoom(code.trim().toUpperCase(), {
        name: name.trim(),
        character,
        initData: initDataRef.current,
      });
      saveSession(result.credentials);
      saveProfile({ name: name.trim(), character });
      haptic("success");
      router.push(`/play/${result.credentials.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xonaga kirib bo‘lmadi");
      haptic("error");
    } finally {
      setJoining(false);
    }
  };

  return (
    <>
      <SiteHeader dense />
      <main id="main" className="shell py-10 md:py-14">
        <div className="max-w-[760px]">
          <span className="eyebrow">Qabulxona</span>
          <h1 className="display mt-4 text-[clamp(2.4rem,6vw,4rem)]">
            Kechaga chipta —<br />
            <em>bir kod</em>
          </h1>
          <p className="lede mt-5">
            Stolni sen yig‘sang — xona egasi bo‘lasan. Do‘sting kodi bilan kirsang — o‘sha stolga
            o‘tirasan. 5 kishi tayyor bo‘lishi bilan chiroqlar o‘chadi.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-6 flex items-start justify-between gap-4 rounded-xl border border-[rgba(255,77,109,0.4)] bg-[rgba(255,77,109,0.08)] px-4 py-3 text-sm text-[#ffd9e0]"
          >
            <span>{error}</span>
            <button type="button" className="text-xs text-muted hover:text-ivory" onClick={() => setError(null)}>
              Yopish
            </button>
          </div>
        ) : null}
        <div className="mt-8 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <form onSubmit={handleCreate} className="card flex flex-col gap-5 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-ivory">Yangi xona</h2>
              <span className="tag rounded-full border border-[rgba(255,77,109,0.35)] px-2.5 py-1 text-rose">
                Egasi bo‘lasan
              </span>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-xs font-medium text-muted">Ismingiz</span>
              <input
                ref={nameRef}
                suppressHydrationWarning
                className="field"
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 20))}
                placeholder="Masalan: Salvatore"
                autoComplete="nickname"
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

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted">Stol joylari</span>
                <select
                  className="field appearance-none"
                  value={seats}
                  onChange={(event) => setSeats(Number(event.target.value))}
                >
                  {[5, 6, 7, 8, 9, 10].map((value) => (
                    <option key={value} value={value}>
                      {value} o‘yinchi
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted">Sur’at</span>
                <select
                  className="field appearance-none"
                  value={tempo}
                  onChange={(event) => setTempo(event.target.value as (typeof TEMPOS)[number]["id"])}
                >
                  {TEMPOS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button type="submit" className="btn btn-primary mt-1 w-full" disabled={creating}>
              {creating ? "Xona ochilmoqda…" : "Xona ochish"}
            </button>
            <p className="text-[11px] leading-relaxed text-muted-dim">
              Telegramda ochsang, isming va avataring Telegram’dan olinadi. Brauzerda mehmon
              sifatida o‘ynaysan.
            </p>
          </form>

          <div ref={joinCardRef} className="flex flex-col gap-4">
            <form onSubmit={handleJoin} className="card flex flex-col gap-4 p-5 sm:p-6">
              <h2 className="font-display text-2xl text-ivory">Kod bilan kirish</h2>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted">Xona kodi</span>
                <input
                  suppressHydrationWarning
                  className="field text-center font-mono text-lg uppercase tracking-[0.45em]"
                  value={code}
                  onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5))}
                  placeholder="ABC12"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  inputMode="text"
                  maxLength={5}
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium text-muted">Stoldagi isming</span>
                <input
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
                <span className="text-xs font-medium text-muted">Personaj</span>
                <CharacterPicker value={character} onChange={setCharacter} compact />
              </div>
              <button type="submit" className="btn btn-ghost w-full" disabled={joining}>
                {joining ? "Kirilmoqda…" : "Stolga o‘tirish"}
              </button>
            </form>

            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Stol qoidalari</p>
              <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-muted">
                <li>· 5–10 o‘yinchi, hamma tayyor bo‘lishi shart</li>
                <li>· Kechasi faqat mafiya yozadi</li>
                <li>· Ovozlar teng bo‘lsa — hech kim chiqmaydi</li>
                <li>· Chiqqan o‘yinchi rolini ochadi</li>
              </ul>
              <Link href="/#rollar" className="link-underline mt-4 text-xs">
                Rollarni ko‘rish
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
