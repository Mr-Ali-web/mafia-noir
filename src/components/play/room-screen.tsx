"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getCharacter } from "@/lib/game/characters";
import { ROLES } from "@/lib/game/roles";
import type { ChatMessage, Player, RoomView } from "@/lib/game/types";
import type { RoomAction } from "@/lib/client/api";
import { formatClock, usePhaseClock, type Notice } from "@/lib/client/use-room";
import { CharacterPortrait } from "@/components/character-portrait";
import { CharacterPicker } from "@/components/play/character-picker";
import { StageFrame } from "@/components/stage/stage-frame";
import { Logo } from "@/components/site-chrome";
import { haptic, shareLink } from "@/lib/telegram/webapp";

interface ScreenProps {
  state: RoomView;
  act: (action: RoomAction) => Promise<{ ok: boolean; error?: string }>;
  pending: string | null;
  notice: Notice;
  onLeave: () => void;
}

const PHASE_COPY: Record<
  RoomView["phase"],
  { label: string; blurb: string; kicker: string }
> = {
  lobby: {
    label: "Qabulxona",
    kicker: "Eshik ochiq",
    blurb: "Do‘stlaringni kutamiz. Hamma tayyor bo‘lganda kecha boshlanadi.",
  },
  night: {
    label: "Kecha",
    kicker: "Chiroqlar o‘chdi",
    blurb: "Shahar uxlaydi. Faqat tanlangan rollar ko‘zini ochadi.",
  },
  dawn: {
    label: "Tong",
    kicker: "Birinchi nur",
    blurb: "Kechagi natija ma’lum bo‘ldi. Shahar hali gapirmaydi.",
  },
  day: {
    label: "Muhokama",
    kicker: "Kun ochildi",
    blurb: "Savol ber, alibi so‘ra, yolg‘onni tut. Har bir gap muhim.",
  },
  vote: {
    label: "Ovoz berish",
    kicker: "Hukm vaqti",
    blurb: "Eng xavfli odamni tanlang. Ovozlar teng bo‘lsa — hech kim chiqmaydi.",
  },
  verdict: {
    label: "Hukm",
    kicker: "Shahar qarori",
    blurb: "Ovozlar sanaldi. Natija e’lon qilinadi.",
  },
  finished: {
    label: "O‘yin tugadi",
    kicker: "Parda",
    blurb: "Hikoya yakunlandi. Rollar ochildi.",
  },
};

const TEAM_LABEL = { mafia: "Mafiya", town: "Shahar" } as const;

function roleFor(player: Player | { role?: Player["role"] }) {
  return player.role ? ROLES[player.role] : null;
}

function CopyButton({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      haptic("success");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`btn btn-ghost ${compact ? "!min-h-[34px] !px-3 text-[11px]" : "!min-h-[38px] !px-4 text-xs"}`}
    >
      {copied ? "Nusxalandi" : "Havolani nusxalash"}
    </button>
  );
}

function RoomTopBar({ state, onLeave }: { state: RoomView; onLeave: () => void }) {
  const url = typeof window !== "undefined" ? window.location.href : "";
  const share = shareLink(url, `Mafia Noir — ${state.code} xonasiga qo‘shil`);
  return (
    <header className="sticky top-0 z-40 border-b border-[rgba(245,240,232,0.08)] bg-[rgba(11,11,18,0.85)] backdrop-blur-xl">
      <div className="shell flex h-16 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
          <span className="hidden sm:block">
            <Logo compact />
          </span>
          <span className="h-4 w-px bg-[rgba(245,240,232,0.16)]" />
          <div className="flex min-w-0 items-center gap-2">
            <span className="font-mono text-[12px] tracking-[0.24em] text-muted">{state.code}</span>
            <button
              type="button"
              onClick={() => void navigator.clipboard?.writeText(url).then(() => haptic("success")).catch(() => undefined)}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[rgba(245,240,232,0.14)] text-muted transition-colors hover:border-[rgba(255,77,109,0.5)] hover:text-ivory"
              aria-label="Xona havolasini nusxalash"
            >
              <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden>
                <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" stroke="currentColor" fill="none" strokeWidth="1.3" />
                <path d="M10.5 5.5V4a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5" stroke="currentColor" fill="none" strokeWidth="1.3" />
              </svg>
            </button>
            <a
              href={share}
              target="_blank"
              rel="noreferrer"
              className="hidden h-7 items-center rounded-md border border-[rgba(245,240,232,0.14)] px-2 text-[11px] text-muted transition-colors hover:border-[rgba(255,77,109,0.5)] hover:text-ivory sm:flex"
            >
              Ulashish
            </a>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted sm:flex">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-[#8fe0c8]" />
            Jonli
          </span>
          <button type="button" onClick={onLeave} className="btn btn-quiet text-xs">
            Chiqish
          </button>
        </div>
      </div>
    </header>
  );
}

function PhaseBanner({ state }: { state: RoomView }) {
  const copy = PHASE_COPY[state.phase];
  const { remaining, total } = usePhaseClock(state);
  const showTimer = Boolean(state.phaseEndsAt) && state.phase !== "lobby" && state.phase !== "finished";
  const percent = total > 0 ? Math.max(0, Math.min(100, (remaining / total) * 100)) : 0;

  return (
    <section className="card relative overflow-hidden p-5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_130%_at_85%_0%,rgba(255,77,109,0.14),transparent_60%)]"
      />
      <div className="relative flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="eyebrow">{copy.kicker}</span>
          <div className="mt-2 flex flex-wrap items-baseline gap-3">
            <h1 className="display text-[clamp(1.7rem,4vw,2.4rem)]">{copy.label}</h1>
            {state.phase !== "lobby" && state.phase !== "finished" ? (
              <span className="text-[11px] uppercase tracking-[0.2em] text-muted">
                {state.round}-raund
              </span>
            ) : null}
          </div>
          <p className="mt-2 max-w-[52ch] text-[13px] leading-relaxed text-muted">{copy.blurb}</p>
        </div>
        {showTimer ? (
          <div className="text-right" aria-live="off">
            <p className="font-mono text-[28px] leading-none text-ivory" aria-label={`${formatClock(remaining)} qoldi`}>
              {formatClock(remaining)}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-muted">qoldi</p>
          </div>
        ) : null}
      </div>
      {showTimer ? (
        <div className="phase-progress relative mt-4">
          <span style={{ width: `${percent}%` }} />
        </div>
      ) : null}
      <div className="relative mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
        <span>
          <span className="text-ivory">{state.players.filter((p) => p.alive).length}</span>{" "}
          {state.phase === "lobby" ? "o‘yinchi" : "tirik"}
        </span>
        <span>
          <span className="text-ivory">{state.players.length}</span> / {state.settings.seats} joy
        </span>
        <span>
          Kecha <span className="text-ivory">{state.settings.nightSeconds}s</span> · Ovoz{" "}
          <span className="text-ivory">{state.settings.voteSeconds}s</span>
        </span>
      </div>
    </section>
  );
}

function RoleCard({ state }: { state: RoomView }) {
  const you = state.you;
  if (!you) return null;
  const role = you.role ? ROLES[you.role] : null;
  const meta = getCharacter(you.character);

  if (state.phase === "lobby" || !role) {
    return (
      <section className="card role-card p-5">
        <span className="eyebrow">Sening o‘rning</span>
        <div className="relative mt-3 flex items-center gap-3">
          <CharacterPortrait character={you.character} size={48} />
          <div>
            <p className="font-display text-xl text-ivory">{you.name}</p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {you.isHost ? "Xona egasi" : "O‘yinchi"} · {meta.epithet}
            </p>
          </div>
        </div>
        <p className="relative mt-4 text-[12.5px] leading-relaxed text-muted">
          Rol kecha boshlanganda beriladi. Personaj — bu faqat sahna ko‘rinishi, u rolni
          oshkor qilmaydi.
        </p>
      </section>
    );
  }

  return (
    <section className="card role-card p-5">
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <span className="eyebrow">Sening kartang</span>
          <h2 className="mt-3 font-display text-2xl text-ivory">{role.name}</h2>
          <p className={`mt-1 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] ${role.team === "mafia" ? "text-rose" : "text-[#8fe0c8]"}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {TEAM_LABEL[role.team]}
          </p>
        </div>
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-full border text-xl ${
            role.team === "mafia"
              ? "border-[rgba(255,77,109,0.45)] bg-[rgba(255,77,109,0.1)] text-rose"
              : "border-[rgba(245,240,232,0.2)] bg-[rgba(245,240,232,0.05)] text-ivory"
          }`}
          aria-hidden
        >
          {role.glyph}
        </span>
      </div>
      <p className="relative mt-4 text-[13px] leading-relaxed text-[#ddd6e4]">{role.detail}</p>

      {!you.alive ? (
        <div className="relative mt-4 rounded-lg border border-[rgba(245,240,232,0.14)] bg-[rgba(11,11,18,0.5)] px-3 py-2 text-[11.5px] text-muted">
          Sen kuzatuvchisan. Ovoz berish va yozish yopiq — lekin hikoyani oxirigacha ko‘rasan.
        </div>
      ) : null}

      {you.teammates.length > 0 ? (
        <div className="relative mt-4 rounded-lg border border-[rgba(255,77,109,0.28)] bg-[rgba(255,77,109,0.06)] px-3 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose">Sening jamoang</p>
          <p className="mt-1 text-[12px] text-[#ffd9e0]">
            {you.teammates
              .map((id) => state.players.find((p) => p.id === id)?.name ?? "?")
              .join(", ")}
          </p>
        </div>
      ) : null}

      {you.investigations.length > 0 ? (
        <div className="relative mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">Tekshiruvlar</p>
          <ul className="mt-2 space-y-1.5">
            {you.investigations.map((item, index) => {
              const target = state.players.find((player) => player.id === item.targetId);
              return (
                <li
                  key={`${item.round}-${item.targetId}-${index}`}
                  className="flex items-center justify-between rounded-lg border border-[rgba(245,240,232,0.1)] px-3 py-1.5 text-[12px]"
                >
                  <span className="text-[#ddd6e4]">{target?.name ?? "Chiqib ketgan"}</span>
                  <span className={item.team === "mafia" ? "text-rose" : "text-[#8fe0c8]"}>
                    {item.team === "mafia" ? "Mafiya" : "Shahar"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function LobbyPanel({
  state,
  act,
  pending,
}: {
  state: RoomView;
  act: ScreenProps["act"];
  pending: string | null;
}) {
  const you = state.you;
  const [character, setCharacter] = useState(you?.character ?? "diva");
  const [showSettings, setShowSettings] = useState(false);
  const currentCharacter = you?.character;

  useEffect(() => {
    if (currentCharacter) setCharacter(currentCharacter);
  }, [currentCharacter]);

  if (!you) return null;

  const tempoValue =
    state.settings.nightSeconds <= 45 ? "tez" : state.settings.nightSeconds >= 90 ? "chuqur" : "klassik";

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-ivory">Tayyorgarlik</h2>
        <span className="tag rounded-full border border-[rgba(245,240,232,0.14)] px-2.5 py-1">
          {state.players.filter((p) => p.ready).length}/{state.players.length} tayyor
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          className={`btn w-full whitespace-normal py-3 text-center leading-snug ${you.isHost ? "btn-primary" : you.ready ? "btn-ghost" : "btn-primary"}`}
          disabled={you.isHost ? !state.canStart || pending === "start" : pending === "ready"}
          onClick={() => {
            if (you.isHost) {
              void act({ type: "start" });
              haptic("success");
            } else {
              void act({ type: "ready", ready: !you.ready });
              haptic("select");
            }
          }}
        >
          {you.isHost
            ? pending === "start"
              ? "Kecha boshlanmoqda…"
              : state.canStart
                ? "Kechani boshlash"
                : state.startBlockedReason ?? "Boshlash uchun kutilmoqda"
            : you.ready
              ? "Tayyor — bekor qilish"
              : "Tayyorman"}
        </button>
        {!you.isHost ? (
          <p className="text-center text-[11px] text-muted-dim">
            Xona egasi hamma tayyor bo‘lganda kechani boshlaydi.
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <CopyButton compact />
        <a
          href={shareLink(
            typeof window !== "undefined" ? window.location.href : "",
            `Mafia Noir — ${state.code} xonasiga qo‘shil`,
          )}
          target="_blank"
          rel="noreferrer"
          className="btn btn-ghost !min-h-[34px] !px-3 text-[11px]"
        >
          Telegramda ulashish
        </a>
      </div>

      <details className="mt-4 rounded-xl border border-[rgba(245,240,232,0.1)] px-4 py-3">
        <summary className="cursor-pointer text-[12px] font-medium text-muted">Personajni almashtirish</summary>
        <div className="mt-3">
          <CharacterPicker
            value={character}
            allowRandom={false}
            onChange={(id) => {
              if (id === "random") return;
              setCharacter(id);
              void act({ type: "character", character: id });
              haptic("select");
            }}
            compact
          />
        </div>
      </details>

      {you.isHost ? (
        <details
          className="mt-3 rounded-xl border border-[rgba(245,240,232,0.1)] px-4 py-3"
          open={showSettings}
          onToggle={(event) => setShowSettings((event.currentTarget as HTMLDetailsElement).open)}
        >
          <summary className="cursor-pointer text-[12px] font-medium text-muted">Stol sozlamalari</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.16em] text-muted-dim">Joylar</span>
              <select
                className="field !min-h-[40px] text-[12px]"
                value={state.settings.seats}
                onChange={(event) => void act({ type: "settings", settings: { seats: Number(event.target.value) } })}
              >
                {[5, 6, 7, 8, 9, 10].map((value) => (
                  <option key={value} value={value} disabled={value < state.players.length}>
                    {value} o‘yinchi
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[10px] uppercase tracking-[0.16em] text-muted-dim">Sur’at</span>
              <select
                className="field !min-h-[40px] text-[12px]"
                value={tempoValue}
                onChange={(event) => {
                  const value = event.target.value;
                  const preset =
                    value === "tez"
                      ? { nightSeconds: 45, daySeconds: 90, voteSeconds: 30 }
                      : value === "chuqur"
                        ? { nightSeconds: 90, daySeconds: 180, voteSeconds: 60 }
                        : { nightSeconds: 60, daySeconds: 120, voteSeconds: 45 };
                  void act({ type: "settings", settings: preset });
                }}
              >
                <option value="tez">Tez — 45s / 90s</option>
                <option value="klassik">Klassik — 60s / 120s</option>
                <option value="chuqur">Chuqur — 90s / 180s</option>
              </select>
            </label>
          </div>
        </details>
      ) : null}
    </section>
  );
}

function ResultNote({ state }: { state: RoomView }) {
  if (state.phase !== "dawn" && state.phase !== "verdict" && state.phase !== "finished") return null;
  let text = "Natija kutilmoqda.";
  if (state.phase === "dawn" && state.lastNightResult) {
    const result = state.lastNightResult;
    if (result.saved) {
      text = "Doktor o‘limni to‘xtatdi. Bu kecha hech kim g‘oyib bo‘lmadi.";
    } else if (result.killedId) {
      const victim = state.players.find((p) => p.id === result.killedId);
      text = `${victim?.name ?? "Biri"} tongni ko‘rmadi. Uning roli e’lon qilindi.`;
    } else {
      text = "Bu kecha hech kim nishonga olinmadi.";
    }
  }
  if (state.phase === "verdict" && state.lastVoteResult) {
    const result = state.lastVoteResult;
    if (result.tie) text = "Ovozlar teng bo‘ldi — shahar hech kimni chiqarmadi.";
    else if (result.eliminatedId) {
      const victim = state.players.find((p) => p.id === result.eliminatedId);
      text = `${victim?.name ?? "Biri"} shahardan chiqarildi. Roli e’lon qilindi.`;
    } else {
      text = "Shahar hech kimga ko‘pchilik ovoz bermadi.";
    }
  }
  return (
    <div className="rounded-lg border border-[rgba(255,77,109,0.24)] bg-[rgba(255,77,109,0.06)] px-3 py-2 text-[12px] leading-relaxed text-[#f2dfe3]">
      {text}
    </div>
  );
}

function ActionPanel({
  state,
  act,
  pending,
  selected,
  setSelected,
}: {
  state: RoomView;
  act: ScreenProps["act"];
  pending: string | null;
  selected: string | null;
  setSelected: (id: string | null) => void;
}) {
  const you = state.you;
  if (!you) return null;
  if (state.phase === "lobby") return <LobbyPanel state={state} act={act} pending={pending} />;
  if (state.phase === "finished") return null;

  if (!you.alive) {
    return (
      <section className="card p-5">
        <h2 className="font-display text-xl text-ivory">Kuzatuv rejimi</h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
          Endi harakat qilolmaysan, lekin stolning hikoyasini kuzatib borishing mumkin.
        </p>
        <ResultNote state={state} />
      </section>
    );
  }

  if (state.phase === "night") {
    const hasActed = Boolean(you.nightTarget);
    const actionLabel =
      you.role === "doctor" ? "Himoya qilish" : you.role === "commissar" ? "Tekshirish" : "Nishonga olish";
    if (!you.canAct) {
      return (
        <section className="card p-5">
          <h2 className="font-display text-xl text-ivory">Shahar uxlaydi</h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
            {you.team === "mafia"
              ? "Bu kecha Don nishonni tanlaydi. Sen jamoang bilan kelishib ol."
              : "Sening rolingda tungi harakat yo‘q. Tongni kut — ertaga ovoz muhim bo‘ladi."}
          </p>
        </section>
      );
    }
    return (
      <section className="card p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl text-ivory">Tungi harakat</h2>
          <span className="tag rounded-full border border-[rgba(255,77,109,0.3)] px-2.5 py-1 text-rose">
            {actionLabel}
          </span>
        </div>
        {hasActed ? (
          <div className="mt-4 rounded-lg border border-[rgba(143,224,200,0.28)] bg-[rgba(143,224,200,0.07)] px-3 py-2.5 text-[12.5px] text-[#c9f4e8]">
            Harakat qabul qilindi. Tongni kutamiz.
          </div>
        ) : (
          <>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Tirik o‘yinchilardan birini tanlang. Tanlov faqat senga ko‘rinadi.
            </p>
            <ul className="mt-3 grid gap-1.5">
              {state.players
                .filter((player) => player.alive && player.id !== you.id)
                .map((player) => {
                  const active = selected === player.id;
                  return (
                    <li key={player.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(player.id);
                          haptic("select");
                        }}
                        aria-pressed={active}
                        className={`flex w-full items-center gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                          active
                            ? "border-[rgba(255,77,109,0.7)] bg-[rgba(255,77,109,0.1)]"
                            : "border-[rgba(245,240,232,0.1)] hover:border-[rgba(245,240,232,0.3)]"
                        }`}
                      >
                        <CharacterPortrait character={player.character} size={30} muted={!active} />
                        <span className="min-w-0 flex-1 truncate text-[13px] text-ivory">{player.name}</span>
                        {active ? <span className="text-[10px] uppercase tracking-[0.14em] text-rose">tanlandi</span> : null}
                      </button>
                    </li>
                  );
                })}
            </ul>
            <button
              type="button"
              className="btn btn-primary mt-3 w-full"
              disabled={!selected || pending === "night"}
              onClick={() => {
                if (!selected) return;
                void act({ type: "night", targetId: selected });
              }}
            >
              {pending === "night" ? "Yuborilmoqda…" : actionLabel}
            </button>
          </>
        )}
      </section>
    );
  }

  if (state.phase === "vote") {
    const votedName =
      you.votedFor === "skip"
        ? "O‘tkazib yubording"
        : you.votedFor
          ? state.players.find((p) => p.id === you.votedFor)?.name ?? "Tanlangan"
          : null;
    return (
      <section className="card p-5">
        <h2 className="font-display text-xl text-ivory">Ovoz berish</h2>
        {votedName ? (
          <div className="mt-4 rounded-lg border border-[rgba(143,224,200,0.28)] bg-[rgba(143,224,200,0.07)] px-3 py-2.5 text-[12.5px] text-[#c9f4e8]">
            Ovozing qabul qilindi: {votedName}.
          </div>
        ) : (
          <>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Kim shahar uchun eng xavfli? Ovozingni ber — tenglik bo‘lsa hech kim chiqmaydi.
            </p>
            <ul className="mt-3 grid max-h-[280px] gap-1.5 overflow-y-auto pr-1">
              {state.players
                .filter((player) => player.alive && player.id !== you.id)
                .map((player) => {
                  const active = selected === player.id;
                  return (
                    <li key={player.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(player.id);
                          haptic("select");
                        }}
                        aria-pressed={active}
                        className={`flex w-full items-center gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                          active
                            ? "border-[rgba(255,77,109,0.7)] bg-[rgba(255,77,109,0.1)]"
                            : "border-[rgba(245,240,232,0.1)] hover:border-[rgba(245,240,232,0.3)]"
                        }`}
                      >
                        <CharacterPortrait character={player.character} size={30} muted={!active} />
                        <span className="min-w-0 flex-1 truncate text-[13px] text-ivory">{player.name}</span>
                        {player.hasVoted ? (
                          <span className="text-[10px] text-muted-dim">ovoz berdi</span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
            </ul>
            <div className="mt-3 grid gap-2">
              <button
                type="button"
                className="btn btn-primary w-full"
                disabled={!selected || pending === "vote"}
                onClick={() => {
                  if (!selected) return;
                  void act({ type: "vote", targetId: selected });
                }}
              >
                {pending === "vote" ? "Yuborilmoqda…" : "Ovoz berish"}
              </button>
              <button
                type="button"
                className="btn btn-quiet w-full"
                disabled={pending === "vote"}
                onClick={() => void act({ type: "vote", targetId: "skip" })}
              >
                O‘tkazib yuborish
              </button>
            </div>
          </>
        )}
      </section>
    );
  }

  return (
    <section className="card p-5">
      <h2 className="font-display text-xl text-ivory">
        {state.phase === "day" ? "Muhokama" : state.phase === "dawn" ? "Tong" : "Hukm"}
      </h2>
      <div className="mt-3">
        <ResultNote state={state} />
      </div>
      <p className="mt-3 text-[12px] leading-relaxed text-muted">
        {state.phase === "day"
          ? "Stol suhbatidan foydalan: savol ber, alibini tekshir. Ovoz berish avtomatik boshlanadi."
          : "Keyingi bosqich o‘zi boshlanadi. Hozircha stolni kuzat."}
      </p>
    </section>
  );
}

function PlayerCard({
  player,
  state,
  isYou,
  teammate,
  onKick,
}: {
  player: RoomView["players"][number];
  state: RoomView;
  isYou: boolean;
  teammate: boolean;
  onKick?: () => void;
}) {
  const role = state.phase === "finished" ? roleFor(player) : null;
  return (
    <li
      className={`rounded-xl border p-3 transition-colors ${
        player.alive
          ? "border-[rgba(245,240,232,0.12)] bg-[rgba(245,240,232,0.03)]"
          : "border-[rgba(245,240,232,0.07)] bg-[rgba(11,11,18,0.35)] opacity-60"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <CharacterPortrait character={player.character} size={34} muted={!player.alive} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[12.5px] font-medium text-ivory">
            <span className="truncate">{player.name}</span>
            {isYou ? (
              <span className="shrink-0 rounded-sm bg-[rgba(255,77,109,0.16)] px-1 text-[9px] uppercase tracking-[0.1em] text-rose">
                siz
              </span>
            ) : null}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[10px] text-muted">
            {player.isHost ? <span className="text-[#d9cfaa]">Egasi</span> : null}
            <span>{player.alive ? "tirik" : "o‘lgan"}</span>
            {teammate ? <span className="text-rose">jamoa</span> : null}
            {state.phase === "vote" && player.hasVoted ? <span>· ovoz berdi</span> : null}
          </p>
          {role ? (
            <p className={`mt-1 text-[10px] uppercase tracking-[0.12em] ${role.team === "mafia" ? "text-rose" : "text-[#8fe0c8]"}`}>
              {role.name}
            </p>
          ) : null}
        </div>
        {onKick ? (
          <button
            type="button"
            onClick={onKick}
            className="flex h-6 w-6 items-center justify-center rounded-md text-muted-dim transition-colors hover:bg-[rgba(255,77,109,0.14)] hover:text-rose"
            aria-label={`${player.name}ni xonadan chiqarish`}
          >
            ×
          </button>
        ) : null}
      </div>
    </li>
  );
}

function PlayerGrid({ state, act, pending }: { state: RoomView; act: ScreenProps["act"]; pending: string | null }) {
  const you = state.you;
  const isHost = Boolean(you?.isHost);
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl text-ivory">Stol</h2>
        <span className="text-[11px] text-muted">
          {state.phase === "lobby"
            ? `${state.players.length} o‘tirgan`
            : `${state.players.filter((p) => p.alive).length} tirik · ${state.players.length} o‘tirgan`}
        </span>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {state.players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            state={state}
            isYou={you?.id === player.id}
            teammate={Boolean(you?.teammates.includes(player.id))}
            onKick={
              isHost && state.phase === "lobby" && you?.id !== player.id && pending !== "kick"
                ? () => {
                    if (window.confirm(`${player.name}ni xonadan chiqarishni tasdiqlaysizmi?`)) {
                      void act({ type: "kick", playerId: player.id });
                    }
                  }
                : undefined
            }
          />
        ))}
        {Array.from({ length: Math.max(0, state.settings.seats - state.players.length) }).map((_, index) => (
          <li
            key={`empty-${index}`}
            className="flex min-h-[64px] items-center justify-center rounded-xl border border-dashed border-[rgba(245,240,232,0.1)] text-[11px] text-muted-dim"
          >
            Bo‘sh joy
          </li>
        ))}
      </ul>
    </section>
  );
}

function ChatPanel({
  state,
  act,
  pending,
}: {
  state: RoomView;
  act: ScreenProps["act"];
  pending: string | null;
}) {
  const you = state.you;
  const [text, setText] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const messages = state.chat;

  useEffect(() => {
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages.length, state.phase]);

  const disabledReason = !you
    ? "Siz kuzatuvchisiz"
    : !you.alive
      ? "O‘lgan o‘yinchi yozmaydi"
      : state.phase === "finished"
        ? "O‘yin tugadi"
        : state.phase === "night" && you.team !== "mafia"
          ? "Kechasi stol jim turadi"
          : null;
  const channel = state.phase === "night" && you?.team === "mafia" ? "mafia" : "town";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = text.trim();
    if (!value || disabledReason) return;
    const result = await act({ type: "chat", text: value });
    if (result.ok) setText("");
  };

  return (
    <section className="card flex min-h-[320px] flex-col p-5 lg:min-h-[380px]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl text-ivory">Stol suhbati</h2>
        <span
          className={`tag rounded-full border px-2.5 py-1 ${
            channel === "mafia"
              ? "border-[rgba(255,77,109,0.4)] text-rose"
              : "border-[rgba(245,240,232,0.14)] text-muted"
          }`}
        >
          {channel === "mafia" ? "Mafiya kanali" : "Umumiy stol"}
        </span>
      </div>

      <div ref={listRef} className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full min-h-[120px] flex-col items-center justify-center gap-2 text-center">
            <span className="font-display text-2xl text-muted-dim">“</span>
            <p className="text-[12px] text-muted">
              {state.phase === "lobby"
                ? "Birinchi gap — seniki. Do‘stlaringni chaqir."
                : "Hozircha jim. Kim birinchi gapiradi?"}
            </p>
          </div>
        ) : (
          messages.map((message: ChatMessage) => {
            const own = message.playerId === you?.id;
            return (
              <div key={message.id} className={`flex flex-col ${own ? "items-end" : "items-start"}`}>
                <div className="flex items-center gap-2 px-1">
                  <span className={`text-[10.5px] font-medium ${own ? "text-rose" : "text-[#cfc6da]"}`}>
                    {own ? "Sen" : message.name}
                  </span>
                  {message.channel === "mafia" ? (
                    <span className="text-[9px] uppercase tracking-[0.14em] text-rose/80">jamoa</span>
                  ) : null}
                </div>
                <p
                  className={`mt-1 max-w-[92%] rounded-xl px-3 py-2 text-[12.5px] leading-relaxed ${
                    own
                      ? "bg-[rgba(255,77,109,0.14)] text-[#fbe8ec]"
                      : "bg-[rgba(245,240,232,0.06)] text-[#e6e0ec]"
                  }`}
                >
                  {message.text}
                </p>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={submit} className="mt-3 border-t border-[rgba(245,240,232,0.08)] pt-3">
        {disabledReason ? (
          <p className="rounded-lg border border-[rgba(245,240,232,0.1)] bg-[rgba(11,11,18,0.4)] px-3 py-2 text-[11.5px] text-muted">
            {disabledReason}
          </p>
        ) : (
          <div className="flex items-center gap-2">
            <input
              className="field !min-h-[40px] flex-1 text-[13px]"
              value={text}
              onChange={(event) => setText(event.target.value.slice(0, 280))}
              placeholder={channel === "mafia" ? "Jamoaga yoz…" : "Stolga yoz…"}
              maxLength={280}
              aria-label="Xabar matni"
            />
            <button
              type="submit"
              className="btn btn-primary !min-h-[40px] !px-4"
              disabled={!text.trim() || pending === "chat"}
              aria-label="Xabarni yuborish"
            >
              {pending === "chat" ? "…" : "Yuborish"}
            </button>
          </div>
        )}
        <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-dim">
          <span>{channel === "mafia" ? "Faqat mafiya ko‘radi" : "Hamma ko‘radi"}</span>
          <span>{text.length}/280</span>
        </div>
      </form>
    </section>
  );
}

export function RoomScreen({ state, act, pending, notice, onLeave }: ScreenProps) {
  const you = state.you;
  const [selected, setSelected] = useState<string | null>(null);
  const canSelect =
    Boolean(you?.alive) &&
    ((state.phase === "night" && Boolean(you?.canAct)) || state.phase === "vote");

  useEffect(() => {
    setSelected(null);
  }, [state.phase, state.round]);

  useEffect(() => {
    if (!selected) return;
    const target = state.players.find((p) => p.id === selected);
    if (!target?.alive) setSelected(null);
  }, [state.players, selected]);

  const seatCount = Math.max(state.settings.seats, state.players.length);
  const seats = state.players.map((player) => ({
    id: player.id,
    character: player.character,
    alive: player.alive,
    selectable: canSelect && player.alive && player.id !== you?.id,
    selected: selected === player.id,
  }));

  const winner = state.winner;

  return (
    <div className="min-h-svh pb-12">
      <RoomTopBar state={state} onLeave={onLeave} />
      <main id="main" className="shell mt-5">
        {notice ? (
          <div
            role={notice.kind === "error" ? "alert" : "status"}
            className={`mb-4 rounded-xl border px-4 py-2.5 text-[12.5px] ${
              notice.kind === "error"
                ? "border-[rgba(255,77,109,0.4)] bg-[rgba(255,77,109,0.08)] text-[#ffd9e0]"
                : "border-[rgba(143,224,200,0.32)] bg-[rgba(143,224,200,0.08)] text-[#c9f4e8]"
            }`}
          >
            {notice.text}
          </div>
        ) : null}

        <PhaseBanner state={state} />

        {winner ? (
          <section className="card mt-4 overflow-hidden border-[rgba(255,77,109,0.35)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="eyebrow">Parda</span>
                <h2 className="display mt-2 text-[clamp(1.7rem,4vw,2.4rem)]">
                  {winner === "mafia" ? "Mafiya kechani oldi" : "Shahar tirik qoldi"}
                </h2>
                <p className="mt-1.5 text-[12.5px] text-muted">
                  {winner === "mafia"
                    ? "Kelishuv ishladi. Shahar oxirgi ovozda ham haqiqatni topa olmadi."
                    : "Komissar, doktor va fuqarolar birga mafiyani stoldan chiqarib yubordi."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/play" className="btn btn-primary">
                  Yangi xona
                </Link>
                <Link href="/" className="btn btn-ghost">
                  Bosh sahifa
                </Link>
              </div>
            </div>
          </section>
        ) : null}

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)]">
          <div className="lg:col-start-2 lg:row-start-1">
            <RoleCard state={state} />
          </div>

          <div className="lg:col-start-1 lg:row-start-1">
            <StageFrame
              variant="table"
              seats={seats}
              seatCount={seatCount}
              onSelect={canSelect ? (id) => setSelected(id) : undefined}
              className="h-[300px] sm:h-[360px]"
              label={`3D stolda ${state.players.length} o‘yinchi o‘tirgan, ${state.phase} bosqichi`}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
                <span className="tag rounded-full border border-[rgba(245,240,232,0.14)] bg-[rgba(11,11,18,0.55)] px-2.5 py-1 backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose" />
                  {state.round > 0 ? `${state.round}-kecha` : "Qabulxona"}
                </span>
                <span className="tag rounded-full border border-[rgba(245,240,232,0.14)] bg-[rgba(11,11,18,0.55)] px-2.5 py-1 backdrop-blur">
                  {state.players.filter((p) => p.alive).length}{" "}
                  {state.phase === "lobby" ? "o‘yinchi" : "tirik"}
                </span>
              </div>
              {canSelect ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
                  <p className="rounded-lg border border-[rgba(245,240,232,0.12)] bg-[rgba(11,11,18,0.7)] px-3 py-1.5 text-center text-[11px] text-muted backdrop-blur">
                    {selected
                      ? "Nishon tanlandi — pastdan tasdiqlang"
                      : "Stoldan nishonni tanlashingiz mumkin"}
                  </p>
                </div>
              ) : null}
            </StageFrame>
          </div>

          <div className="lg:col-start-2 lg:row-start-2">
            <ActionPanel
              state={state}
              act={act}
              pending={pending}
              selected={selected}
              setSelected={setSelected}
            />
          </div>

          <div className="lg:col-start-1 lg:row-start-2">
            <PlayerGrid state={state} act={act} pending={pending} />
          </div>

          <div className="lg:col-start-2 lg:row-start-3">
            <ChatPanel state={state} act={act} pending={pending} />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(245,240,232,0.08)] px-4 py-3 text-[11px] text-muted">
          <span>Xona kodi: <span className="font-mono tracking-[0.24em] text-ivory">{state.code}</span></span>
          <span>Rollar va tekshiruvlar faqat o‘z o‘yinchisiga ko‘rinadi.</span>
        </div>
      </main>
    </div>
  );
}
