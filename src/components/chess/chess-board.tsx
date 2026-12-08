"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChessPiece } from "@/components/chess/chess-pieces";
import {
  legalMovesFrom,
  parseFen,
  squareName,
  type Color,
  type Move,
  type PieceType,
} from "@/lib/chess/engine";
import type { ChessCredentials } from "@/lib/client/chess-api";
import { joinChessRoom, loadChessSession, saveChessSession } from "@/lib/client/chess-api";
import { loadProfile } from "@/lib/client/api";
import { useChessRoom } from "@/lib/client/use-chess-room";
import { BOT_LEVELS } from "@/lib/chess/ai";
import { haptic, initTelegram, telegramInitData, telegramUserName } from "@/lib/telegram/webapp";

const REASON_LABEL: Record<string, string> = {
  checkmate: "shoh va mat",
  resign: "taslim bo‘ldi",
  stalemate: "pat",
  fifty: "50 yurish qoidasi",
  material: "kam material",
};

const PIECE_NAME: Record<PieceType, string> = {
  k: "shoh",
  q: "farzin",
  r: "rux",
  b: "fil",
  n: "ot",
  p: "piyoda",
};

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard blocked — code stays visible for manual copy */
    }
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button type="button" onClick={copy} className="shelf-btn shelf-btn-ghost !min-h-[40px] !px-3.5 text-[13px]">
      {copied ? "Nusxalandi" : label}
    </button>
  );
}

function PlayerCard({
  name,
  color,
  online,
  active,
  empty,
}: {
  name: string;
  color: Color;
  online: boolean;
  active: boolean;
  empty?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-[16px] border px-3.5 py-2.5 text-[#221C3A] ${
        active ? "border-[#C9BCF8] bg-white" : "border-[var(--sh-line)] bg-white"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="h-3 w-3 shrink-0 rounded-full border"
          style={{
            background: color === "w" ? "#fff" : "#1A1533",
            borderColor: "#1A1533",
          }}
        />
        <span className="truncate text-sm font-semibold">
          {empty ? "Bo‘sh o‘rindiq" : name}
        </span>
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#5F5878]">
          {color === "w" ? "oq" : "qora"}
        </span>
      </div>
      {!empty ? (
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#5F5878]">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ background: online ? "#0F9E93" : "#C4BFD6" }}
          />
          {online ? "onlayn" : "oflayn"}
        </span>
      ) : null}
    </div>
  );
}

export function ChessRoom({ code }: { code: string }) {
  const { state, loading, fatalError, notice, pending, refresh, act, adopt } = useChessRoom(code);
  const [session, setSession] = useState<ChessCredentials | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [promotion, setPromotion] = useState<{ from: number; to: number } | null>(null);
  const [confirmResign, setConfirmResign] = useState(false);
  const [joinName, setJoinName] = useState("");
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const initDataRef = useRef<string | undefined>(undefined);
  const resignTimer = useRef<number | null>(null);

  useEffect(() => {
    setSession(loadChessSession(code));
    const profile = loadProfile();
    if (profile?.name) setJoinName(profile.name);
    let active = true;
    void (async () => {
      const app = await initTelegram();
      if (!active) return;
      initDataRef.current = telegramInitData(app);
      const telegramName = telegramUserName(app);
      if (telegramName) setJoinName((current) => current || telegramName);
    })();
    return () => {
      active = false;
      if (resignTimer.current) window.clearTimeout(resignTimer.current);
    };
  }, [code]);

  useEffect(() => {
    setSelected(null);
    setPromotion(null);
    setConfirmResign(false);
  }, [state?.fen]);

  const fen = state?.fen ?? null;
  const position = useMemo(() => (fen ? parseFen(fen) : null), [fen]);
  const myColor = state?.you?.color ?? null;
  const flipped = myColor === "b";
  const boardMoves = useMemo(() => {
    if (!position || selected === null) return [] as Move[];
    return legalMovesFrom(position, selected);
  }, [position, selected]);
  const myTurn = Boolean(
    state && myColor && !state.status.over && !state.needsOpponent && state.turn === myColor,
  );

  const submit = async (from: number, to: number, promo?: PieceType) => {
    setPromotion(null);
    setSelected(null);
    const ok = await act({ type: "move", from, to, promotion: promo as "q" | undefined });
    if (ok) haptic("light");
  };

  const onSquare = (square: number) => {
    if (!state || !position || !myColor || pending || !myTurn) return;
    const piece = position.board[square];
    if (selected !== null) {
      const options = boardMoves.filter((move) => move.to === square);
      if (options.length > 0) {
        if (options.length > 1) {
          setPromotion({ from: selected, to: square });
          return;
        }
        void submit(selected, square, options[0].promotion);
        return;
      }
    }
    if (piece && piece.color === myColor) {
      setSelected(square === selected ? null : square);
      return;
    }
    setSelected(null);
  };

  const handleResign = () => {
    if (!confirmResign) {
      setConfirmResign(true);
      if (resignTimer.current) window.clearTimeout(resignTimer.current);
      resignTimer.current = window.setTimeout(() => setConfirmResign(false), 3500);
      return;
    }
    setConfirmResign(false);
    void act({ type: "resign" });
  };

  const handleJoin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (joinName.trim().length < 2) {
      setJoinError("Ismingizni kiriting (kamida 2 belgi)");
      return;
    }
    setJoinError(null);
    setJoining(true);
    try {
      const result = await joinChessRoom(code, {
        name: joinName.trim(),
        initData: initDataRef.current,
      });
      saveChessSession(result.credentials);
      setSession(result.credentials);
      adopt(result.state, result.credentials.token);
      haptic("success");
    } catch (error) {
      setJoinError(error instanceof Error ? error.message : "Stolga kirilmadi");
      haptic("error");
    } finally {
      setJoining(false);
    }
  };

  const inviteUrl = typeof window === "undefined" ? "" : `${window.location.origin}/play/chess/${code}`;

  if (loading && !state) {
    return (
      <div className="shelf">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-8">
          <div className="mx-auto h-10 w-56 animate-pulse rounded-full bg-white/70" />
          <div className="mx-auto mt-6 aspect-square w-full max-w-[520px] animate-pulse rounded-[22px] bg-white/70" />
          <p className="sr-only">Stol yuklanmoqda</p>
        </div>
      </div>
    );
  }

  if (fatalError) {
    return (
      <div className="shelf">
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Stol topilmadi</h1>
          <p className="mt-3 text-sm text-[var(--sh-muted)]">{fatalError}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" className="shelf-btn" onClick={() => void refresh()}>
              Qayta urinish
            </button>
            <Link href="/play/chess" className="shelf-btn shelf-btn-ghost">
              Yangi stol
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!state) return null;

  const notSeated = !session || !state.you;
  const white = state.players.find((player) => player.color === "w");
  const black = state.players.find((player) => player.color === "b");
  const status = state.status;
  const statusLine = notSeated
    ? "Stolga qo‘shiling"
    : state.needsOpponent
      ? "Sherik kutilmoqda…"
      : status.over
        ? status.draw
          ? `Durang (${REASON_LABEL[status.reason ?? ""] ?? "tenglik"})`
          : status.winner === myColor
            ? "Siz yutdingiz"
            : state.bot
              ? "Bot yutdi"
              : "Sherik yutdi"
        : state.turn === myColor
          ? status.check
            ? "Shoh! Sizning yurishingiz"
            : "Sizning yurishingiz"
          : state.bot
            ? "Bot o‘ylayapti…"
            : status.check
              ? "Sherik shoh ostida"
              : "Sherikning navbati";

  const movePairs: Array<{ number: number; white?: string; black?: string }> = [];
  state.history.forEach((entry, index) => {
    const pairIndex = Math.floor(index / 2);
    if (!movePairs[pairIndex]) movePairs[pairIndex] = { number: pairIndex + 1 };
    if (entry.color === "w") movePairs[pairIndex].white = entry.san;
    else movePairs[pairIndex].black = entry.san;
  });

  return (
    <div className="shelf">
      <header className="border-b border-[var(--sh-line)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <Link
            href="/play/chess"
            className="flex items-center gap-2 text-sm font-medium text-[var(--sh-muted)] transition-colors hover:text-[var(--sh-text)]"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3 5 8l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Javon
          </Link>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm tracking-[0.3em]">{state.code}</span>
            <CopyButton text={inviteUrl} label="Havola" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-1 pb-16 pt-5 sm:px-6 sm:pt-8">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <section className="mx-auto w-full max-w-[520px]">
            <PlayerCard
              name={flipped ? (white?.name ?? "") : (black?.name ?? "")}
              color={flipped ? "w" : "b"}
              online={flipped ? Boolean(white?.online) : Boolean(black?.online)}
              active={
                !state.needsOpponent && state.turn === (flipped ? "w" : "b") && !status.over
              }
              empty={flipped ? !white : !black}
            />

            <div className="relative mt-2.5">
              <div className="rounded-[14px] bg-[#262421] p-1.5 shadow-[0_24px_48px_-30px_rgba(0,0,0,0.85)] ring-1 ring-white/10 sm:p-2">
                <div
                  className="grid grid-cols-8 overflow-hidden rounded-[6px]"
                  role="grid"
                  aria-label="Shaxmat taxtasi"
                >
                  {(flipped ? Array.from({ length: 64 }, (_, index) => 63 - index) : Array.from({ length: 64 }, (_, index) => index)).map(
                    (square, visualIndex) => {
                      const piece = position?.board[square] ?? null;
                      const file = square % 8;
                      const rank = Math.floor(square / 8);
                      const light = (file + rank) % 2 === 0;
                      const isSelected = selected === square;
                      const isTarget = boardMoves.some((move) => move.to === square);
                      const isCapture = isTarget && Boolean(piece);
                      const isLast =
                        state.lastMove?.from === square || state.lastMove?.to === square;
                      const isCheck =
                        status.check &&
                        piece?.type === "k" &&
                        piece.color === position?.turn;
                      const row = Math.floor(visualIndex / 8);
                      const col = visualIndex % 8;
                      return (
                        <button
                          key={square}
                          type="button"
                          role="gridcell"
                          onClick={() => onSquare(square)}
                          aria-label={`${squareName(square)}${piece ? `, ${piece.color === "w" ? "oq" : "qora"} ${PIECE_NAME[piece.type]}` : ""}${isTarget ? ", yurish mumkin" : ""}`}
                          className="group relative flex aspect-square items-center justify-center focus-visible:z-10"
                          style={{ background: light ? "#EBECD0" : "#779556" }}
                        >
                          {isLast ? (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0"
                              style={{ background: "rgba(247, 247, 105, 0.45)" }}
                            />
                          ) : null}
                          {isSelected ? (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0"
                              style={{ background: "rgba(247, 247, 105, 0.6)" }}
                            />
                          ) : null}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-100 group-hover:opacity-100"
                            style={{ background: "rgba(255, 255, 255, 0.14)" }}
                          />
                          {isCheck ? (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0"
                              style={{
                                background:
                                  "radial-gradient(circle, rgba(255, 70, 70, 0.95) 0%, rgba(231, 35, 35, 0.62) 45%, rgba(231, 35, 35, 0) 74%)",
                              }}
                            />
                          ) : null}
                          {row === 7 ? (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-0.5 right-1 text-[9px] font-semibold leading-none sm:text-[11px]"
                              style={{ color: light ? "#779556" : "#EBECD0" }}
                            >
                              {"abcdefgh"[flipped ? 7 - file : file]}
                            </span>
                          ) : null}
                          {col === 0 ? (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-1 top-0.5 text-[9px] font-semibold leading-none sm:text-[11px]"
                              style={{ color: light ? "#779556" : "#EBECD0" }}
                            >
                              {rank + 1}
                            </span>
                          ) : null}
                          {piece ? (
                            <span
                              className="pointer-events-none absolute inset-[5%] z-[1]"
                              style={{ filter: "drop-shadow(0 2px 1.5px rgba(0, 0, 0, 0.32))" }}
                            >
                              <ChessPiece type={piece.type} color={piece.color} />
                            </span>
                          ) : null}
                          {isTarget && !isCapture ? (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute z-[2] h-[30%] w-[30%] rounded-full"
                              style={{ background: "rgba(20, 28, 18, 0.22)" }}
                            />
                          ) : null}
                          {isCapture ? (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-[3%] z-[2] rounded-full"
                              style={{ boxShadow: "inset 0 0 0 5px rgba(20, 28, 18, 0.18)" }}
                            />
                          ) : null}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>

              {promotion ? (
                <div className="absolute inset-0 z-20 flex items-center justify-center rounded-[18px] bg-[rgba(26,21,51,0.55)] p-4">
                  <div className="shelf-soft w-full max-w-[280px] p-4 text-center">
                    <p className="text-sm font-semibold">Qaysi donaga aylantiramiz?</p>
                    <div className="mt-3 grid grid-cols-4 gap-2">
                      {(["q", "r", "b", "n"] as PieceType[]).map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => void submit(promotion.from, promotion.to, type)}
                          className="flex min-h-[52px] items-center justify-center rounded-[12px] border border-[var(--sh-line)] bg-white text-2xl hover:bg-[var(--sh-accent-soft)]"
                          aria-label={type === "q" ? "Farzin" : type === "r" ? "Rux" : type === "b" ? "Fil" : "Ot"}
                        >
                          <span className="h-9 w-9">
                            <ChessPiece type={type} color={myColor ?? "w"} />
                          </span>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="mt-3 text-xs font-medium text-[var(--sh-muted)] underline"
                      onClick={() => {
                        setPromotion(null);
                        setSelected(null);
                      }}
                    >
                      Bekor qilish
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <PlayerCard
              name={flipped ? (black?.name ?? "") : (white?.name ?? "")}
              color={flipped ? "b" : "w"}
              online={flipped ? Boolean(black?.online) : Boolean(white?.online)}
              active={
                !state.needsOpponent && state.turn === (flipped ? "b" : "w") && !status.over
              }
              empty={flipped ? !black : !white}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
              <p
                className="text-sm font-semibold"
                aria-live="polite"
                style={{
                  color: status.over && !status.draw && status.winner === myColor ? "#15803D" : undefined,
                }}
              >
                {statusLine}
                {pending ? <span className="ml-2 text-xs font-normal text-[var(--sh-muted)]">yuborilmoqda…</span> : null}
              </p>
              {!status.over && !state.needsOpponent ? (
                <button
                  type="button"
                  onClick={handleResign}
                  className="rounded-full border border-[var(--sh-line)] bg-white px-3 py-1.5 text-xs font-semibold text-[#9F1239] transition-colors hover:bg-[#FDEFF2]"
                >
                  {confirmResign ? "Tasdiqlash uchun bosing" : "Taslim bo‘lish"}
                </button>
              ) : null}
            </div>

            {notice ? (
              <p role="alert" className="mt-2 rounded-[12px] border border-[#7F1D1D] bg-[#2A1113] px-3 py-2 text-xs font-medium text-[#FCA5A5]">
                {notice}
              </p>
            ) : null}
          </section>

          <aside className="mx-3 flex flex-col gap-3 sm:mx-0">
            {notSeated ? (
              <form onSubmit={handleJoin} className="shelf-soft p-4">
                <h2 className="text-base font-semibold">Stolga qo‘shilish</h2>
                <p className="mt-1 text-xs text-[var(--sh-muted)]">
                  Qora tomon bo‘lib o‘ynaysiz. Ismingizni kiriting.
                </p>
                {joinError ? (
                  <p role="alert" className="mt-2 text-xs font-medium text-[#FCA5A5]">
                    {joinError}
                  </p>
                ) : null}
                <label htmlFor="join-name" className="mt-3 block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--sh-muted)]">
                  Ismingiz
                </label>
                <input
                  id="join-name"
                  value={joinName}
                  onChange={(event) => setJoinName(event.target.value)}
                  className="shelf-input mt-1.5"
                  maxLength={20}
                  placeholder="Masalan: Vali"
                  autoComplete="nickname"
                />
                <button type="submit" className="shelf-btn mt-3 w-full" disabled={joining}>
                  {joining ? "Kirilmoqda…" : state.needsOpponent ? "O‘yinga qo‘shilish" : "Kuzatuvchi sifatida kirish"}
                </button>
              </form>
            ) : null}

            {state.needsOpponent ? (
              <div className="shelf-soft p-4">
                <h2 className="text-base font-semibold">Sherikni chaqiring</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--sh-muted)]">
                  Havolani yuboring yoki kodni ayting. U kirishi bilan oq tomon sizda qoladi.
                </p>
                <p className="mt-3 font-mono text-2xl tracking-[0.3em]">{state.code}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <CopyButton text={inviteUrl} label="Havolani nusxalash" />
                  <CopyButton text={state.code} label="Kodni nusxalash" />
                </div>
                <div className="mt-4 border-t border-[var(--sh-line)] pt-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--sh-muted)]">
                    Yoki bot bilan o‘ynang
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--sh-muted)]">
                    Hech kim kelmasa, kuchini o‘zingiz tanlang — Grandmagistr Magnus
                    taktikasiga yaqin hisoblaydi.
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {BOT_LEVELS.map((level) => (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => void act({ type: "bot", level: level.id })}
                        disabled={pending}
                        className="min-h-[40px] rounded-[12px] border border-[#D7CEF4] bg-white px-2 text-[12px] font-semibold text-[#221C3A] transition-colors hover:bg-[#EFEBFB] disabled:opacity-60"
                        title={level.blurb}
                      >
                        {level.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {status.over ? (
              <div className="shelf-soft p-4">
                <h2 className="text-base font-semibold">
                  {status.draw
                    ? "Durang"
                    : status.winner === myColor
                      ? "G‘alaba!"
                      : "Bu safar sherik kuchli"}
                </h2>
                <p className="mt-1 text-xs text-[var(--sh-muted)]">
                  {REASON_LABEL[status.reason ?? ""] ?? "o‘yin tugadi"}.{" "}
                  {state.bot
                    ? "Ranglar almashadi va yangi partiya darhol boshlanadi."
                    : "Ikkala tomon ham tasdiqlasa, ranglar almashadi."}
                </p>
                <button
                  type="button"
                  className="shelf-btn mt-3 w-full"
                  onClick={() => void act({ type: "rematch" })}
                  disabled={pending || state.rematchVotes.includes(myColor!)}
                >
                  {state.rematchVotes.includes(myColor!) ? "Sherik tasdig‘i kutilmoqda…" : "Yana o‘ynash"}
                </button>
                <Link href="/play/chess" className="mt-2 block text-center text-xs font-medium text-[var(--sh-muted)] underline">
                  Yangi stol ochish
                </Link>
              </div>
            ) : null}

            <div className="shelf-soft p-4">
              <h2 className="text-sm font-semibold">Yurishlar</h2>
              {movePairs.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--sh-muted)]">Hali yurish yo‘q.</p>
              ) : (
                <ol className="mt-2 max-h-56 overflow-y-auto pr-1 text-sm">
                  {movePairs.map((pair) => (
                    <li key={pair.number} className="grid grid-cols-[2rem_1fr_1fr] gap-2 py-1 tabular-nums">
                      <span className="text-xs text-[var(--sh-muted)]">{pair.number}.</span>
                      <span className="font-medium">{pair.white ?? "—"}</span>
                      <span className="font-medium">{pair.black ?? ""}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <p className="px-1 text-[11px] leading-relaxed text-[var(--sh-muted)]">
              Taxta serverda tekshiriladi: qoidaga mos kelmagan yurish qabul qilinmaydi.
              Sessiya shu qurilmada saqlanadi.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
