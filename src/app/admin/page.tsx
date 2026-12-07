import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  adminToken,
  isAdmin,
  keyMatches,
  sessionValue,
} from "@/lib/server/admin";
import { statsSnapshot } from "@/lib/server/stats";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Noir Arena",
  robots: { index: false, follow: false },
};

async function signIn(formData: FormData) {
  "use server";
  const value = String(formData.get("key") ?? "");
  if (!keyMatches(value)) redirect("/admin?error=1");
  const session = sessionValue();
  if (!session) redirect("/admin");
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, session, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin");
}

async function signOut() {
  "use server";
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin");
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function Metric({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-2xl border border-[rgba(245,240,232,0.1)] bg-[rgba(245,240,232,0.03)] p-4">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-dim">{label}</p>
      <p className="mt-1 font-display text-3xl text-ivory">{value}</p>
      {hint ? <p className="mt-1 text-[11px] text-muted">{hint}</p> : null}
    </div>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const configured = Boolean(adminToken());
  const authed = configured && (await isAdmin());

  if (!configured) {
    return (
      <main className="shell flex min-h-[100svh] max-w-[560px] flex-col justify-center">
        <h1 className="font-display text-3xl text-ivory">Admin panel</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          `ADMIN_TOKEN` sozlanmagan. Render xizmatining Environment bo‘limida kamida 16
          belgili kalit qo‘shing, so‘ng sahifani yangilang.
        </p>
      </main>
    );
  }

  if (!authed) {
    const { error } = await searchParams;
    return (
      <main className="shell flex min-h-[100svh] max-w-[460px] flex-col justify-center">
        <h1 className="font-display text-3xl text-ivory">Admin panel</h1>
        <p className="mt-2 text-sm text-muted">Faqat siz uchun. Kalitni kiriting.</p>
        <form action={signIn} className="mt-6 flex flex-col gap-3">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-medium text-muted">Kalit</span>
            <input
              type="password"
              name="key"
              required
              autoComplete="current-password"
              className="field"
            />
          </label>
          {error ? (
            <p role="alert" className="text-xs font-medium text-[#ff8fa3]">
              Kalit noto‘g‘ri.
            </p>
          ) : null}
          <button type="submit" className="shelf-btn bg-[#ff4d6d] text-[#14090f]">
            Kirish
          </button>
        </form>
      </main>
    );
  }

  const stats = statsSnapshot();
  return (
    <main className="shell max-w-[920px] py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-dim">
            Noir Arena
          </p>
          <h1 className="mt-1 font-display text-4xl text-ivory">Admin panel</h1>
          <p className="mt-2 text-sm text-muted">
            Ishga tushgan: {new Date(stats.startedAt).toLocaleString("uz-UZ")} ·{" "}
            {formatUptime(stats.uptimeSeconds)} ishlayapti
          </p>
        </div>
        <form action={signOut}>
          <button type="submit" className="shelf-btn shelf-btn-ghost !min-h-[38px] !px-4 text-[12px]">
            Chiqish
          </button>
        </form>
      </div>

      <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-muted">
        Foydalanuvchilar
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Jami" value={stats.users.total} hint="noyob odam" />
        <Metric label="Telegram bot" value={stats.users.telegram} hint="botga yozganlar" />
        <Metric label="Mini App" value={stats.users.miniApp} hint="o‘yin ochganlar" />
        <Metric label="Mehmon" value={stats.users.anonymous} hint="telegramsiz kirganlar" />
      </div>

      <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-muted">
        O‘yinlar
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Xonalar" value={stats.rooms.created} hint={`${stats.rooms.joined} marta qo‘shilish`} />
        <Metric label="Shaxmat stollari" value={stats.chess.tables} hint={`${stats.chess.botTables} bot bilan`} />
        <Metric label="Yurishlar" value={stats.chess.moves} />
        <Metric label="Bot yurishlari" value={stats.chess.botMoves} />
      </div>

      <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-muted">
        Uyg‘oq turish
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Metric label="O‘z-o‘zini turtish" value={stats.warm.selfPings} hint="har 10 daqiqada" />
        <Metric
          label="Oxirgi ping"
          value={stats.warm.lastPingAt ? new Date(stats.warm.lastPingAt).toLocaleTimeString("uz-UZ") : "—"}
        />
        <Metric
          label="APP_URL"
          value={stats.warm.appUrlConfigured ? "bor" : "yo‘q"}
          hint={stats.warm.appUrlConfigured ? "self-ping ishlaydi" : "self-ping ishlamaydi"}
        />
      </div>

      <p className="mt-8 text-[12px] leading-relaxed text-muted-dim">
        Hisoblar server ishlab turgan davr uchun. Render konteyner qayta ishga tushsa
        (deploy yoki platforma restart), raqamlar noldan boshlanadi — bot esa birinchi
        kirgan odamda uyg‘onib, keyin o‘zini o‘zi uyg‘oq tutadi.
      </p>
    </main>
  );
}
