"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ArcadeGame } from "@/lib/arcade/catalog";
import { thumbnailUnavailable } from "@/lib/arcade/catalog";
import { useArcadeCatalog } from "@/lib/client/use-arcade";
import { haptic } from "@/lib/telegram/webapp";

const ALL = "Hammasi";

function GameCard({ game }: { game: ArcadeGame }) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const image = imgRef.current;
    if (image && thumbnailUnavailable(image)) setThumbFailed(true);
  }, []);

  return (
    <Link
      href={`/play/arcade/${game.id}`}
      onClick={() => haptic("light")}
      className="arcade-card group"
      aria-label={`${game.title} — ${game.category} o‘yinini ochish`}
    >
      <span className="arcade-card__media">
        {thumbFailed ? (
          <span className="arcade-card__initial" aria-hidden="true">
            {game.title.trim().charAt(0).toUpperCase()}
          </span>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element -- distributor thumbnails are served from their CDN */
          <img
            ref={imgRef}
            src={game.thumb}
            alt=""
            loading="lazy"
            decoding="async"
            width={384}
            height={288}
            referrerPolicy="no-referrer"
            onError={() => setThumbFailed(true)}
          />
        )}
        <span className="arcade-card__play" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
            <path d="M6.5 4.2a1 1 0 0 1 1.5-.87l7.1 4.8a1 1 0 0 1 0 1.74l-7.1 4.8a1 1 0 0 1-1.5-.87V4.2Z" />
          </svg>
        </span>
      </span>
      <span className="arcade-card__body">
        <span className="arcade-card__title">{game.title}</span>
        <span className="arcade-card__meta">{game.category}</span>
      </span>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="arcade-card arcade-card--skeleton" aria-hidden="true">
      <span className="skeleton aspect-[4/3] w-full rounded-xl" />
      <span className="mt-3 block h-4 w-3/4 rounded-full bg-[var(--sh-line)]" />
      <span className="mt-2 block h-3 w-1/3 rounded-full bg-[var(--sh-line)]" />
    </div>
  );
}

export function ArcadeHub() {
  const { games, status, source, retry } = useArcadeCatalog();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);

  const categories = useMemo(() => {
    const unique = new Set(games.map((game) => game.category));
    return [ALL, ...[...unique].sort((a, b) => a.localeCompare(b))];
  }, [games]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return games.filter((game) => {
      if (category !== ALL && game.category !== category) return false;
      if (!needle) return true;
      return game.title.toLowerCase().includes(needle) || game.category.toLowerCase().includes(needle);
    });
  }, [games, query, category]);

  return (
    <div className="shelf arcade-shell">
      <header className="sticky top-0 z-40 border-b border-[var(--sh-line)] bg-[rgba(246,242,235,0.9)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/" className="arcade-back" onClick={() => haptic("light")}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M13 8H4M7.5 3.5 3 8l4.5 4.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Javon
          </Link>
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--sh-muted)]">
            Arcade · GameMonetize
          </p>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-8">
        <p className="shelf-eyebrow">Arcade</p>
        <h1 className="display-hero mt-4 !text-[clamp(2rem,6vw,3.4rem)]">Bir bosishda o‘yin</h1>
        <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[var(--sh-muted)]">
          Litsenziyalangan katalogdan tanlangan {games.length > 0 ? games.length : 20} ta o‘yin.
          Hech narsa yuklamaysiz — o‘yin shu sahifada ochiladi va telefonda ham ishlaydi.
        </p>

        <div className="arcade-toolbar mt-8">
          <label className="arcade-search">
            <span className="sr-only">O‘yin qidirish</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
              <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="O‘yin nomi yoki janr"
              className="arcade-search__input"
            />
          </label>
          <span className="arcade-toolbar__count" aria-live="polite">
            {status === "loading" ? "Yuklanmoqda…" : `${visible.length} ta o‘yin`}
          </span>
        </div>

        {categories.length > 2 ? (
          <div className="no-scrollbar arcade-chips mt-4" role="tablist" aria-label="Janrlar">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={category === item}
                className={`arcade-chip ${category === item ? "arcade-chip--active" : ""}`}
                onClick={() => {
                  haptic("select");
                  setCategory(item);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        ) : null}

        {source === "fallback" && status === "ready" ? (
          <p className="arcade-notice mt-6" role="status">
            Distribyutor katalogi hozir javob bermadi — quyida zaxira ro‘yxat ko‘rsatilgan.
          </p>
        ) : null}

        {status === "error" ? (
          <div className="arcade-empty mt-10" role="alert">
            <h2 className="text-lg font-semibold">Katalog yuklanmadi</h2>
            <p className="mt-2 max-w-[46ch] text-sm text-[var(--sh-muted)]">
              Internet aloqasini tekshiring yoki qayta urinib ko‘ring. O‘yinlar GameMonetize
              serverlaridan ochiladi.
            </p>
            <button type="button" onClick={retry} className="shelf-btn mt-5">
              Qayta urinish
            </button>
          </div>
        ) : status === "loading" && visible.length === 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="arcade-empty mt-10">
            <h2 className="text-lg font-semibold">Bu janrda o‘yin topilmadi</h2>
            <p className="mt-2 text-sm text-[var(--sh-muted)]">
              Boshqa nom bilan qidirib ko‘ring yoki janrni «{ALL}»ga qaytaring.
            </p>
            <button
              type="button"
              className="shelf-btn shelf-btn-ghost mt-5"
              onClick={() => {
                setQuery("");
                setCategory(ALL);
              }}
            >
              Filtrni tozalash
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}

        <p className="mt-12 text-[12px] leading-relaxed text-[var(--sh-muted)]">
          O‘yinlar GameMonetize distribyutori katalogidan olinadi va litsenziyasi bilan
          taqdim etiladi. Katalog har soatda yangilanadi.
        </p>
      </main>
    </div>
  );
}
