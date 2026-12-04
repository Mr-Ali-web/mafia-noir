"use client";

import Link from "next/link";
import { useState } from "react";
import { CHARACTERS, getCharacter, type CharacterId } from "@/lib/game/characters";
import { CharacterPortrait } from "@/components/character-portrait";
import { StageFrame } from "@/components/stage/stage-frame";
import { haptic } from "@/lib/telegram/webapp";

const FEATURES = [
  { title: "3D qahramon sahnasi", note: "Har personaj o‘z soyasi va chirog‘i bilan" },
  { title: "Matnli kelishuv", note: "Real vaqtda, kechasi faqat mafiya yozadi" },
  { title: "Xavfsiz xona nazorati", note: "Kod bilan kirish va egasi moderatsiyasi" },
];

export function HeroSection() {
  const [selected, setSelected] = useState<CharacterId>("don");
  const meta = getCharacter(selected);

  return (
    <section id="sahna" className="shell pt-10 md:pt-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
        <div className="max-w-[600px]">
          <span className="eyebrow">MAFIA • REAL VAQT</span>
          <h1 className="display mt-5 text-[clamp(2.7rem,7.2vw,5.1rem)]">
            Har bir kecha —
            <br />
            <em>yangi hikoya</em>
          </h1>
          <p className="lede mt-7">
            Do‘stlaring bilan xonaga kir, 3D personajni tanla va kechadan omon chiq. Rollar, kecha
            harakatlari va jonli raundlar bir joyda.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/play" className="btn btn-primary">
              Xonaga kirish
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                <path d="M3 8h9M8.5 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <a href="#qoidalar" className="btn btn-ghost">
              Qanday o‘ynaladi
            </a>
          </div>
          <dl className="mt-10 grid max-w-[440px] grid-cols-3 gap-4 border-t border-[rgba(245,240,232,0.1)] pt-6">
            <div>
              <dt className="tag">O‘yinchi</dt>
              <dd className="mt-1.5 font-display text-[26px] leading-none text-ivory">5–10</dd>
            </div>
            <div>
              <dt className="tag">O‘yin, daq</dt>
              <dd className="mt-1.5 font-display text-[26px] leading-none text-ivory">20–30</dd>
            </div>
            <div>
              <dt className="tag">Sahna</dt>
              <dd className="mt-1.5 font-display text-[26px] leading-none text-ivory">3D</dd>
            </div>
          </dl>
        </div>

        <div className="min-w-0">
          <StageFrame
            variant="hero"
            selected={selected}
            className="h-[420px] sm:h-[520px] lg:h-[600px]"
            label={`3D sahnada ${meta.name} va yonida ikki qahramon, spot chiroq ostida`}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5">
              <span className="tag rounded-full border border-[rgba(245,240,232,0.14)] bg-[rgba(11,11,18,0.55)] px-3 py-1.5 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-rose" />
                Sahna 01
              </span>
              <span className="tag rounded-full border border-[rgba(245,240,232,0.14)] bg-[rgba(11,11,18,0.55)] px-3 py-1.5 backdrop-blur">
                3D · Jonli
              </span>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(11,11,18,0.55)_35%,rgba(11,11,18,0.94))] p-5 pt-16">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-rose">
                    {meta.epithet}
                  </p>
                  <p className="mt-1 font-display text-[28px] leading-tight text-ivory">{meta.name}</p>
                  <p className="mt-1.5 max-w-[34ch] text-[12.5px] leading-relaxed text-muted">
                    {meta.blurb}
                  </p>
                </div>
                <span className="hidden shrink-0 font-display text-sm text-muted sm:block">
                  {String(CHARACTERS.findIndex((c) => c.id === selected) + 1).padStart(2, "0")} / 06
                </span>
              </div>
            </div>
          </StageFrame>

          <div className="mt-4">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-dim">
              Personajni tanla
            </p>
            <div
              role="group"
              aria-label="Sahna personajini tanlash"
              className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:flex-wrap"
            >
              {CHARACTERS.map((character) => {
                const active = character.id === selected;
                return (
                  <button
                    key={character.id}
                    type="button"
                    className="chip shrink-0 !min-h-[42px] !py-1 !pl-1.5 !pr-3"
                    data-active={active}
                    aria-pressed={active}
                    onClick={() => {
                      setSelected(character.id);
                      haptic("select");
                    }}
                  >
                    <CharacterPortrait character={character.id} size={26} muted={!active} />
                    <span className="whitespace-nowrap text-[12px]">
                      {character.shortName}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-[rgba(245,240,232,0.1)] bg-[rgba(245,240,232,0.08)] sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="bg-[#101019] px-5 py-5">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ivory">
              <span className="h-1 w-1 rounded-full bg-rose" />
              {feature.title}
            </p>
            <p className="mt-1.5 pl-3 text-[12px] leading-relaxed text-muted">{feature.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
