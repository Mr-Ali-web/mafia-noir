import Link from "next/link";
import { CopyLinkButton } from "@/components/shelf/copy-link";
import { GameArt } from "@/components/shelf/game-art";
import { HeroStage } from "@/components/shelf/hero-stage";
import { TiltCard } from "@/components/shelf/tilt-card";
import { ARCADE, PARTNER_GAMES, type GameMeta } from "@/lib/games/catalog";
import { ARCADE_LIMIT } from "@/lib/arcade/config";

function GameTile({ game, index }: { game: GameMeta; index: number }) {
  return (
    <TiltCard className="h-full">
      <Link
        href={game.href}
        className="shelf-tile group h-full"
        style={{ "--tile-accent": game.accent } as React.CSSProperties}
      >
        <span className="tile-shine" aria-hidden="true" />
        <div className="shelf-tile__art">
          <span className="shelf-tile__index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <GameArt id={game.id} />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{game.title}</h3>
            {game.badge ? <span className="shelf-badge">{game.badge}</span> : null}
          </div>
          <p className="text-[13px] leading-relaxed text-[var(--sh-muted)]">{game.tagline}</p>
          <div className="shelf-meta mt-auto pt-2">
            <span>{game.players} o‘yinchi</span>
            <span>{game.minutes} daq</span>
            <span className="shelf-play">
              O‘ynash
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Mafia Noir — bosh sahifa">
      <span className="wordmark-mark flex h-9 w-9 items-center justify-center rounded-full text-[15px] font-semibold text-white">
        M
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[13px] font-semibold tracking-[0.16em]">MAFIA NOIR</span>
        <span className="mt-1 hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--sh-muted)] sm:block">
          O‘yinlar javoni
        </span>
      </span>
    </Link>
  );
}

function ArcadeBanner() {
  return (
    <Link href={ARCADE.href} className="arcade-banner group">
      <div className="arcade-banner__art" aria-hidden="true">
        <span className="arcade-mini arcade-mini--teal" />
        <span className="arcade-mini arcade-mini--amber" />
        <span className="arcade-mini arcade-mini--rose" />
        <span className="arcade-mini arcade-mini--blue" />
        <span className="arcade-mini arcade-mini--green" />
        <span className="arcade-mini arcade-mini--rose" />
      </div>
      <div className="arcade-banner__body">
        <span className="shelf-badge">Arcade</span>
        <h3 className="mt-3 text-[22px] font-semibold tracking-[-0.02em]">{ARCADE.title}</h3>
        <p className="mt-2 max-w-[48ch] text-[13px] leading-relaxed text-[var(--sh-muted)]">
          {ARCADE.tagline}
        </p>
        <span className="shelf-play mt-4">
          {ARCADE_LIMIT} ta o‘yinni ochish
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    </Link>
  );
}

export function GameShelf() {
  return (
    <div className="shelf">
      <header className="sticky top-0 z-40 border-b border-[var(--sh-line)] bg-[rgba(246,242,235,0.86)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <Wordmark />
          <nav aria-label="Javon navigatsiyasi" className="flex items-center gap-2">
            <Link
              href="#javon"
              className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-[var(--sh-muted)] transition-colors hover:text-[var(--sh-text)] sm:inline-flex"
            >
              Javon
            </Link>
            <Link
              href="/play/mafia"
              className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-[var(--sh-muted)] transition-colors hover:text-[var(--sh-text)] sm:inline-flex"
            >
              Mafia
            </Link>
            <Link href="/play/arcade" className="shelf-btn !min-h-[42px] !px-4 text-[13px]">
              Arcade
            </Link>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="hero-section relative overflow-hidden border-b border-[var(--sh-line)]">
          <div aria-hidden="true" className="hero-aurora pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="hero-floor pointer-events-none absolute inset-x-0 bottom-0" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:pb-24 lg:pt-16">
            <div className="max-w-xl">
              <p className="shelf-eyebrow">
                <span
                  className="h-[7px] w-[7px] rounded-full bg-[var(--sh-accent)]"
                  aria-hidden="true"
                />
                3D stol · {PARTNER_GAMES.length} ta sherik o‘yini · {ARCADE_LIMIT} ta arcade
              </p>
              <h1 className="display-hero mt-5">
                Bugun nima
                <span className="display-hero__accent">o‘ynaymiz?</span>
              </h1>
              <p className="hero-lede mt-6 max-w-[46ch]">
                Ikki haqiqiy ko‘p o‘yinchi rejimi — shaxmat va mafia — yoki bir bosishda
                ochiladigan {ARCADE_LIMIT} ta tayyor arcade o‘yin. Sherigingizni kod bilan
                chaqiring, qolganini biz hal qilamiz.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#javon" className="shelf-btn shelf-btn--lg">
                  Javonni ochish
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
                <CopyLinkButton />
              </div>
              <ul className="hero-facts mt-8">
                <li>Hisob shart emas</li>
                <li>Telefonda ham silliq</li>
                <li>O‘zbek, rus, ingliz</li>
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-[520px]">
              <HeroStage label="3D stol: shaxmat donalari, o‘yin kublari va kartalar" />
              <div className="stage-chip stage-chip--top">
                <span className="stage-chip__dot" aria-hidden="true" />
                Jonli 3D sahna
              </div>
              <div className="stage-chip stage-chip--bottom">
                <strong>{PARTNER_GAMES.length}</strong> sherik bilan ·{" "}
                <strong>{ARCADE_LIMIT}</strong> arcade
              </div>
            </div>
          </div>
        </section>

        <section id="javon" className="mx-auto max-w-6xl px-4 py-14 sm:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="shelf-eyebrow">Sherik bilan</p>
              <h2 className="section-title mt-3">Ikki kishi — bitta stol</h2>
              <p className="mt-2 max-w-[52ch] text-sm text-[var(--sh-muted)]">
                Xona kodi bilan kirish kifoya. Shaxmatda navbat, mafiada davra.
              </p>
            </div>
            <span className="section-count">{PARTNER_GAMES.length} ta</span>
          </div>
          <div className="mt-7 grid gap-5 md:grid-cols-2">
            {PARTNER_GAMES.map((game, index) => (
              <GameTile key={game.id} game={game} index={index} />
            ))}
          </div>
        </section>

        <section className="section-quick border-y border-[var(--sh-line)]">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="shelf-eyebrow">Arcade</p>
                <h2 className="section-title mt-3">Kuting, yuklamang — shunchaki o‘ynang</h2>
                <p className="mt-2 max-w-[56ch] text-sm text-[var(--sh-muted)]">
                  Litsenziyalangan GameMonetize katalogidan eng ko‘p o‘ynalgan{" "}
                  {ARCADE_LIMIT} ta o‘yin. Telefonda ham, kompyuterda ham ishlaydi.
                </p>
              </div>
              <span className="section-count">{ARCADE_LIMIT} ta</span>
            </div>
            <ArcadeBanner />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-8 lg:py-16">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { value: String(PARTNER_GAMES.length), label: "sherik bilan" },
              { value: String(ARCADE_LIMIT), label: "arcade o‘yin" },
              { value: "2", label: "xona rejimi" },
              { value: "0", label: "yuklab olish" },
            ].map((stat) => (
              <div key={stat.label} className="stat-card">
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="border-t border-[var(--sh-line)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-[13px] text-[var(--sh-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>Mafia Noir · Telegram Mini App · O‘zbek tilida</span>
          <div className="flex flex-wrap gap-4">
            <Link href="/" className="hover:text-[var(--sh-text)]">
              Bosh sahifa
            </Link>
            <Link href="/play/mafia" className="hover:text-[var(--sh-text)]">
              Mafia
            </Link>
            <Link href="/play/chess" className="hover:text-[var(--sh-text)]">
              Shaxmat
            </Link>
            <Link href="/play/arcade" className="hover:text-[var(--sh-text)]">
              Arcade
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
