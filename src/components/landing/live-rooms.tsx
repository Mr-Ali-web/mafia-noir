"use client";

import Link from "next/link";
import { useRooms } from "@/lib/client/use-room";
import { getCharacter } from "@/lib/game/characters";
import { CharacterPortrait } from "@/components/character-portrait";

const phaseLabel: Record<string, string> = {
  lobby: "Qabulxona",
  night: "Kecha",
  dawn: "Tong",
  day: "Kun",
  vote: "Ovoz",
  verdict: "Hukm",
  finished: "Tugadi",
};

export function LiveRoomsSection() {
  const { data, loading, error, reload } = useRooms();

  return (
    <section id="xonalar" className="shell border-t border-[rgba(245,240,232,0.08)] py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Ochiq xonalar</span>
          <h2 className="display mt-4 text-[clamp(2rem,4vw,3rem)]">Stol allaqachon qizigan</h2>
        </div>
        {data ? (
          <p className="text-xs text-muted">
            <span className="text-ivory">{data.openCount}</span> ochiq xona ·{" "}
            <span className="text-ivory">{data.liveCount}</span> jonli o‘yin ·{" "}
            <span className="text-ivory">{data.totalPlayers}</span> o‘yinchi
          </p>
        ) : null}
      </div>

      <div className="mt-7" aria-live="polite">
        {loading && !data ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Xonalar yuklanmoqda">
            {[0, 1, 2].map((index) => (
              <div key={index} className="card p-5">
                <div className="skeleton h-3 w-20" />
                <div className="skeleton mt-4 h-5 w-40" />
                <div className="skeleton mt-5 h-10 w-full" />
              </div>
            ))}
          </div>
        ) : error && !data ? (
          <div className="card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium text-ivory">Xonalar ro‘yxati ochilmadi</p>
              <p className="mt-1 text-sm text-muted">{error}</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={reload}>
              Qayta urinish
            </button>
          </div>
        ) : data && data.rooms.length === 0 ? (
          <div className="card flex flex-col items-start justify-between gap-5 border-dashed p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[rgba(255,77,109,0.35)] bg-[rgba(255,77,109,0.08)] font-display text-xl text-rose">
                ✦
              </span>
              <div>
                <p className="font-medium text-ivory">Hozircha ochiq xona yo‘q</p>
                <p className="mt-1 max-w-[46ch] text-sm text-muted">
                  Birinchi bo‘lib stolni yig‘. 5 kishi tayyor bo‘lganda kecha boshlanadi.
                </p>
              </div>
            </div>
            <Link href="/play" className="btn btn-primary shrink-0">
              Xona ochish
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data?.rooms.map((room) => {
              const host = getCharacter(room.hostCharacter);
              return (
                <Link
                  key={room.code}
                  href={`/play?join=${room.code}`}
                  className="card group flex flex-col gap-4 p-5 transition-colors hover:border-[rgba(255,77,109,0.45)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] tracking-[0.3em] text-muted">
                      {room.code}
                    </span>
                    <span className="tag rounded-full border border-[rgba(245,240,232,0.12)] px-2.5 py-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose" />
                      {phaseLabel[room.phase] ?? room.phase}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CharacterPortrait character={room.hostCharacter} size={40} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ivory">{room.hostName} xonasi</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {host.epithet} · {room.players}/{room.seats} o‘yinchi
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-[rgba(245,240,232,0.08)] pt-3 text-xs">
                    <span className="text-muted">
                      {room.seats - room.players > 0
                        ? `${room.seats - room.players} joy bo‘sh`
                        : "To‘lgan"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-ivory transition-colors group-hover:text-rose">
                      Kirish
                      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
                        <path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
