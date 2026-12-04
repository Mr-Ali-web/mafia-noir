"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { clearSession, loadSession, type Credentials } from "@/lib/client/api";
import { useRoom } from "@/lib/client/use-room";
import { JoinGate } from "@/components/play/join-gate";
import { RoomScreen } from "@/components/play/room-screen";
import { Logo } from "@/components/site-chrome";

function RoomLoading({ label = "Xona yuklanmoqda" }: { label?: string }) {
  return (
    <div className="min-h-svh">
      <div className="shell flex h-16 items-center justify-between">
        <Logo compact />
        <span className="tag">{label}</span>
      </div>
      <div className="shell mt-5" aria-busy="true">
        <div className="skeleton h-[150px] w-full rounded-2xl" />
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.18fr_0.82fr]">
          <div className="skeleton h-[320px] rounded-2xl" />
          <div className="skeleton h-[220px] rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

function RoomError({ message, code }: { message: string; code: string }) {
  return (
    <main id="main" className="min-h-svh">
      <div className="shell flex h-16 items-center justify-between">
        <Logo compact />
        <Link href="/play" className="text-xs text-muted hover:text-ivory">
          Qabulxona
        </Link>
      </div>
      <div className="shell flex flex-col items-center justify-center py-20 text-center">
        <span className="font-display text-5xl text-rose">404</span>
        <h1 className="display mt-4 text-3xl">Xona yopilgan</h1>
        <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-muted">{message}</p>
        <p className="mt-2 font-mono text-[11px] tracking-[0.3em] text-muted-dim">{code}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/play" className="btn btn-primary">
            Yangi xona ochish
          </Link>
          <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>
            Qayta urinish
          </button>
        </div>
      </div>
    </main>
  );
}

export function RoomClient({ code }: { code: string }) {
  const router = useRouter();
  const [session, setSession] = useState<Credentials | null | undefined>(undefined);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    setSession(loadSession(code));
  }, [code]);

  const { state, loading, fatalError, sessionExpired, pending, notice, act } = useRoom(
    code,
    session?.token ?? null,
    Boolean(session),
  );

  const leave = useCallback(async () => {
    if (!window.confirm("Xonadan chiqishni tasdiqlaysizmi? Sessiya o‘chadi.")) return;
    setLeaving(true);
    if (session) await act({ type: "leave" });
    clearSession(code);
    router.push("/play");
  }, [act, code, router, session]);

  if (session === undefined) return <RoomLoading />;

  if (!session || sessionExpired) {
    return (
      <JoinGate
        code={code}
        expired={Boolean(sessionExpired)}
        onJoined={(credentials) => setSession(credentials)}
      />
    );
  }

  if (fatalError) return <RoomError message={fatalError} code={code} />;
  if (!state) return <RoomLoading label={loading ? "Ulanish" : "Kutilmoqda"} />;

  return (
    <RoomScreen
      state={state}
      act={act}
      pending={leaving ? "leave" : pending}
      notice={notice}
      onLeave={() => void leave()}
    />
  );
}
