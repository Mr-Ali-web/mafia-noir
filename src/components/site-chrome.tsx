import Image from "next/image";
import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="Noir Arena — bosh sahifa">
      <Image src="/logo.svg" alt="" width={36} height={36} className="h-9 w-9 shrink-0" priority />
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap font-display text-[15px] tracking-[0.18em] text-ivory">
          NOIR ARENA
        </span>
        {!compact ? (
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.28em] text-muted-dim">
            Mafia · Shaxmat · Arcade
          </span>
        ) : null}
      </span>
    </Link>
  );
}

export function SiteHeader({ dense = false }: { dense?: boolean }) {
  return (
    <header
      className={`${
        dense ? "relative" : "sticky top-0"
      } z-40 border-b border-[rgba(245,240,232,0.07)] bg-[rgba(11,11,18,0.94)] backdrop-blur-xl`}
    >
      <div className="shell flex h-[72px] items-center justify-between gap-4">
        <Logo compact={dense} />
        {dense ? (
          <span className="hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-dim sm:block">
            Qabulxona
          </span>
        ) : (
          <nav aria-label="Asosiy navigatsiya" className="hidden items-center gap-8 text-sm md:flex">
            <a className="text-muted transition-colors hover:text-ivory" href="#sahna">
              Sahna
            </a>
            <a className="text-muted transition-colors hover:text-ivory" href="#qoidalar">
              Qoidalar
            </a>
            <a className="text-muted transition-colors hover:text-ivory" href="#rollar">
              Rollar
            </a>
            <a className="text-muted transition-colors hover:text-ivory" href="#xavfsizlik">
              Xavfsizlik
            </a>
          </nav>
        )}
        <Link href="/play" className="btn btn-ghost !min-h-[40px] !px-4 text-[13px]">
          Xonaga kirish
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[rgba(245,240,232,0.08)] py-10">
      <div className="shell flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Logo compact />
          <span className="hidden text-xs text-muted-dim sm:block">
            O‘zbek tilida · Telegram Mini App
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted">
          <a className="hover:text-ivory" href="#qoidalar">
            Qoidalar
          </a>
          <a className="hover:text-ivory" href="#xavfsizlik">
            Xavfsizlik
          </a>
          <Link className="hover:text-ivory" href="/play">
            Qabulxona
          </Link>
          <span className="text-muted-dim">© {new Date().getFullYear()} Noir Arena</span>
        </div>
      </div>
    </footer>
  );
}
