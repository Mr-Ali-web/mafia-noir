import Link from "next/link";
import type { ReactNode } from "react";

export function GameFrame({
  title,
  tagline,
  hint,
  children,
}: {
  title: string;
  tagline: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div className="shelf">
      <header className="border-b border-[var(--sh-line)]">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/play"
            className="flex items-center gap-2 text-sm font-medium text-[var(--sh-muted)] transition-colors hover:text-[var(--sh-text)]"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3 5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Javon
          </Link>
          <span className="text-[13px] font-semibold uppercase tracking-[0.16em]">{title}</span>
          <Link href="/play" className="text-sm font-medium text-[var(--sh-muted)] hover:text-[var(--sh-text)]">
            Boshqa
          </Link>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-4xl px-3 pb-14 pt-7 sm:px-6 sm:pt-10">
        <div className="mx-auto max-w-[560px] px-1 text-center">
          <p className="shelf-eyebrow justify-center">Bir bosishda</p>
          <h1 className="mt-3 text-[clamp(1.9rem,5.5vw,2.7rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--sh-muted)]">{tagline}</p>
        </div>
        <div className="mt-6">{children}</div>
        <p className="mx-auto mt-6 max-w-[46ch] text-center text-xs leading-relaxed text-[var(--sh-muted)]">
          {hint}
        </p>
      </main>
    </div>
  );
}

export function GamePanel({ children }: { children: ReactNode }) {
  return <div className="shelf-soft mx-auto max-w-[520px] p-3 sm:p-4">{children}</div>;
}

export function GameOverlay({
  title,
  detail,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}: {
  title: string;
  detail: string;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}) {
  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-[18px] bg-[rgba(26,21,51,0.55)] p-4">
      <div className="shelf-soft w-full max-w-[300px] p-5 text-center">
        <h2 className="text-xl font-semibold tracking-[-0.02em]">{title}</h2>
        <p className="mt-2 text-sm text-[var(--sh-muted)]">{detail}</p>
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" className="shelf-btn w-full" onClick={onPrimary}>
            {primaryLabel}
          </button>
          {secondaryLabel && onSecondary ? (
            <button type="button" className="shelf-btn shelf-btn-ghost w-full" onClick={onSecondary}>
              {secondaryLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
