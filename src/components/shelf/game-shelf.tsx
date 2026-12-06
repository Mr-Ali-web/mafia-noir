import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { CopyLinkButton } from "@/components/shelf/copy-link";
import { GameArt } from "@/components/shelf/game-art";
import { HeroStage } from "@/components/shelf/hero-stage";
import { ARCADE, GAMES, type GameMeta } from "@/lib/games/catalog";
import { ARCADE_LIMIT } from "@/lib/arcade/config";

const ORDER = ["mafia", "chess", "arcade"] as const;

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Noir Arena — bosh sahifa">
      <Image src="/logo.svg" alt="" width={36} height={36} className="h-9 w-9 shrink-0" priority />
      <span className="flex flex-col leading-none">
        <span className="text-[13px] font-semibold tracking-[0.18em]">NOIR ARENA</span>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.24em] text-[var(--lb-muted)]">
          Mafia · Shaxmat · Arcade
        </span>
      </span>
    </Link>
  );
}

function GameCard({ game, wide }: { game: GameMeta; wide?: boolean }) {
  return (
    <Link
      href={game.href}
      className={wide ? "lb-card lb-card--wide" : "lb-card"}
      style={{ "--lb-accent": game.accent } as CSSProperties}
    >
      <div className="lb-card__top">
        <span className="lb-card__badge">{game.badge ?? "O‘yin"}</span>
        <span className="lb-card__art" aria-hidden="true">
          <GameArt id={game.id} />
        </span>
      </div>
      <div>
        <h3 className="lb-card__title">{game.title}</h3>
        <p className="lb-card__tag">{game.tagline}</p>
      </div>
      <div className="lb-card__foot">
        <div className="lb-meta">
          <span>{game.players} o‘yinchi</span>
          <span>{game.minutes} daq</span>
        </div>
        <span className="lb-go">
          O‘ynash
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </Link>
  );
}

function TabIcon({ name }: { name: "home" | "mafia" | "chess" | "arcade" }) {
  if (name === "home") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "mafia") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 11c0-2.2 2.6-3 4.9-2.4 1.9.5 3.2 1.3 4.1 1.9.7-.6 2-1.4 4.1-1.9C18.4 8 21 8.8 21 11c0 2.1-2.4 3.6-5.2 3.1-1.6-.3-2.7-1-3.4-1.6-.5.6-1.6 1.3-3.4 1.6C6.2 14.6 3 13.1 3 11Z"
          fill="currentColor"
        />
        <ellipse cx="8" cy="11" rx="1.5" ry="0.9" fill="#0b0b12" />
        <ellipse cx="16" cy="11" rx="1.5" ry="0.9" fill="#0b0b12" />
      </svg>
    );
  }
  if (name === "chess") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M9 3h6l-1 4h-1.2l.9 6.2c1.4.9 2.2 2.3 2.4 4.1H8.9c.2-1.8 1-3.2 2.4-4.1L12.2 3H9Z" />
        <rect x="7.6" y="18.6" width="8.8" height="2.4" rx="1.1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3" y="7" width="18" height="11" rx="3.4" />
      <path d="M7.5 12.5h3M9 11v3M15.5 12h.01M17.8 13.8h.01" strokeLinecap="round" />
    </svg>
  );
}

const TABS = [
  { key: "home" as const, label: "Uy", href: "/" },
  { key: "mafia" as const, label: "Mafia", href: "/play/mafia" },
  { key: "chess" as const, label: "Shaxmat", href: "/play/chess" },
  { key: "arcade" as const, label: "Arcade", href: "/play/arcade" },
];

export function GameShelf() {
  const games = ORDER.map((id) => GAMES.find((game) => game.id === id)).filter(
    (game): game is GameMeta => Boolean(game),
  );

  return (
    <div className="lobby">
      <header className="lb-header">
        <div className="lb-wrap lb-header__bar">
          <Wordmark />
          <div className="flex items-center gap-2">
            <span className="lb-live">
              <span className="lb-live__dot" aria-hidden="true" />
              Jonli
            </span>
            <Link href={ARCADE.href} className="lb-btn lb-btn--ghost !min-h-[38px] !px-3 text-[12px]">
              Arcade
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="lb-wrap">
        <section className="lb-hero">
          <div>
            <p className="lb-eyebrow">Kecha · Shaxmat · Arcade</p>
            <h1 className="lb-title">
              Bugun nima
              <em>o‘ynaymiz?</em>
            </h1>
            <p className="lb-lede">
              Uchta tayyor stol: sherik bilan shaxmat, 5–10 kishilik mafia kechasi va bir
              bosishda ochiladigan {ARCADE_LIMIT} ta arcade o‘yin. Yuklab olish yo‘q — ochib,
              o‘ynaysiz.
            </p>
            <div className="lb-actions">
              <Link href="/play/mafia" className="lb-btn lb-btn--primary">
                Mafia stol ochish
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
              <CopyLinkButton className="lb-btn lb-btn--ghost" />
            </div>
            <ul className="lb-facts">
              <li>Hisob shart emas</li>
              <li>Telefonda silliq</li>
              <li>UZ · RU · EN</li>
            </ul>
          </div>

          <div className="lb-stage">
            <HeroStage label="3D stol: shaxmat donalari, o‘yin kublari va kartalar" />
            <span className="lb-chip lb-chip--top">
              <span aria-hidden="true">●</span> Jonli 3D sahna
            </span>
            <span className="lb-chip lb-chip--bottom">
              <strong>2</strong> sherik · <strong>{ARCADE_LIMIT}</strong> arcade
            </span>
          </div>
        </section>

        <section className="lb-section" id="javon">
          <div className="lb-section__head">
            <h2 className="lb-section__title">O‘yinlar</h2>
            <span className="lb-section__count">{games.length} ta stol</span>
          </div>
          <div className="lb-grid">
            {games.map((game) => (
              <GameCard key={game.id} game={game} wide={game.id === "mafia"} />
            ))}
          </div>

          <dl className="lb-stats">
            <div className="lb-stat">
              <b>3</b>
              <span>tayyor stol</span>
            </div>
            <div className="lb-stat">
              <b>{ARCADE_LIMIT}</b>
              <span>arcade o‘yin</span>
            </div>
            <div className="lb-stat">
              <b>0</b>
              <span>yuklab olish</span>
            </div>
            <div className="lb-stat">
              <b>3</b>
              <span>til: UZ · RU · EN</span>
            </div>
          </dl>
        </section>

        <footer className="lb-footer">
          <span>Noir Arena · Telegram Mini App</span>
          <div className="lb-footer__links">
            <Link href="/play/mafia">Mafia</Link>
            <Link href="/play/chess">Shaxmat</Link>
            <Link href="/play/arcade">Arcade</Link>
            <Link href="/mafia">Mafia haqida</Link>
          </div>
        </footer>
      </main>

      <nav className="lb-tabs" aria-label="Bo‘limlar">
        {TABS.map((tab, index) => (
          <Link
            key={tab.key}
            href={tab.href}
            className="lb-tab"
            aria-current={index === 0 ? "page" : undefined}
          >
            <TabIcon name={tab.key} />
            {tab.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
