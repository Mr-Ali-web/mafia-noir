import Link from "next/link";
import { CopyLinkButton } from "@/components/shelf/copy-link";
import { GameArt } from "@/components/shelf/game-art";
import { GAMES, PARTNER_GAMES, QUICK_GAMES, type GameMeta } from "@/lib/games/catalog";

function GameTile({ game }: { game: GameMeta }) {
  return (
    <Link
      href={game.href}
      className="shelf-tile group"
      style={{ "--tile-accent": game.accent } as React.CSSProperties}
    >
      <div className="shelf-tile__art">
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
  );
}

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Mafia Noir — bosh sahifa">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--sh-text)] text-[15px] font-semibold text-white">
        M
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[13px] font-semibold tracking-[0.16em]">MAFIA NOIR</span>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--sh-muted)]">
          O‘yinlar javoni
        </span>
      </span>
    </Link>
  );
}

export function GameShelf() {
  return (
    <div className="shelf">
      <header className="sticky top-0 z-40 border-b border-[var(--sh-line)] bg-[rgba(244,241,251,0.88)] backdrop-blur-xl">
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
            <Link href="/play/chess" className="shelf-btn !min-h-[42px] !px-4 text-[13px]">
              <span className="hidden sm:inline">Shaxmat o‘ynash</span>
              <span className="sm:hidden">Shaxmat</span>
            </Link>
          </nav>
        </div>
      </header>

      <main id="main">
        <section className="relative overflow-hidden border-b border-[var(--sh-line)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(46rem 26rem at 82% -10%, rgba(91,61,245,0.18), transparent 62%), radial-gradient(30rem 20rem at 4% 8%, rgba(255,77,109,0.10), transparent 70%)",
            }}
          />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-24 lg:pt-16">
            <div className="max-w-xl">
              <p className="shelf-eyebrow">Javon · {GAMES.length} ta o‘yin</p>
              <h1 className="mt-4 text-[clamp(2.4rem,7vw,3.9rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-balance">
                Bugun nima o‘ynaymiz?
              </h1>
              <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-[var(--sh-muted)] sm:text-base">
                Shaxmat sherik bilan, mafia davra bilan, qolgani bir bosishda. Har bir
                karta qancha odam kerakligini va qancha vaqt olishini oldindan aytadi.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#javon" className="shelf-btn">
                  Javonni ochish
                </a>
                <CopyLinkButton />
              </div>
              <p className="mt-6 flex items-center gap-2 text-[13px] text-[var(--sh-muted)]">
                <span className="live-dot inline-block h-2 w-2 rounded-full bg-[#0F9E93]" />
                O‘yin hisob talab qilmaydi — kod bilan kiriladi
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-[430px] pb-8 pr-2 sm:pb-10">
              <div className="shelf-soft relative z-10 p-4">
                <div
                  className="rounded-[16px] p-3"
                  style={{ background: "linear-gradient(140deg, #ECE7FF, #F8F6FF)" }}
                >
                  <GameArt id="chess" />
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 px-1 pb-1">
                  <div>
                    <p className="text-sm font-semibold">Shaxmat · 2 o‘yinchi</p>
                    <p className="text-xs text-[var(--sh-muted)]">Kod bilan sherik chaqiring</p>
                  </div>
                  <span className="shelf-badge">Yangi</span>
                </div>
              </div>
              <div className="shelf-soft absolute -left-2 bottom-0 z-20 w-32 rotate-[-8deg] p-2.5 sm:-left-7 sm:w-36">
                <GameArt id="2048" />
              </div>
              <div className="shelf-soft absolute -right-1 top-0 z-20 w-36 rotate-[7deg] p-2.5 sm:-right-5 sm:w-40">
                <GameArt id="mafia" />
              </div>
            </div>
          </div>
        </section>

        <section id="javon" className="mx-auto max-w-6xl px-4 py-14 sm:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="shelf-eyebrow">Sherik bilan</p>
              <h2 className="mt-3 text-[clamp(1.6rem,4vw,2.2rem)] font-semibold tracking-[-0.025em]">
                Ikki kishi — bitta stol
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm text-[var(--sh-muted)]">
                Xona kodi bilan kirish kifoya. Shaxmatda navbat, mafiada davra.
              </p>
            </div>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {PARTNER_GAMES.map((game) => (
              <GameTile key={game.id} game={game} />
            ))}
          </div>
        </section>

        <section className="border-y border-[var(--sh-line)] bg-[var(--sh-surface)]">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 lg:py-20">
            <p className="shelf-eyebrow">Bir bosishda</p>
            <h2 className="mt-3 text-[clamp(1.6rem,4vw,2.2rem)] font-semibold tracking-[-0.025em]">
              Kuting, yuklamang — shunchaki o‘ynang
            </h2>
            <p className="mt-2 max-w-[56ch] text-sm text-[var(--sh-muted)]">
              Sakkiz qisqa o‘yin, har biri telefonda ham, kompyuterda ham ishlaydi.
            </p>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {QUICK_GAMES.map((game) => (
                <GameTile key={game.id} game={game} />
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-8 lg:py-16">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { value: String(GAMES.length), label: "ta o‘yin" },
              { value: String(PARTNER_GAMES.length), label: "sherik bilan" },
              { value: String(QUICK_GAMES.length), label: "bir bosishda" },
              { value: "0", label: "yuklab olish" },
            ].map((stat) => (
              <div key={stat.label} className="shelf-soft flex flex-col px-4 py-5">
                <dt className="order-2 text-xs font-medium text-[var(--sh-muted)]">{stat.label}</dt>
                <dd className="text-[28px] font-semibold tabular-nums tracking-[-0.02em]">
                  {stat.value}
                </dd>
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
          </div>
        </div>
      </footer>
    </div>
  );
}
