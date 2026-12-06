const INTERVAL_MS = 10 * 60 * 1000;
const FIRST_PING_MS = 45 * 1000;

export interface WarmState {
  pings: number;
  lastAt: string | null;
}

function shared(): { state: WarmState; started: boolean } {
  const holder = globalThis as typeof globalThis & {
    __noirWarm?: { state: WarmState; started: boolean };
  };
  holder.__noirWarm ??= { state: { pings: 0, lastAt: null }, started: false };
  return holder.__noirWarm;
}

export function warmState(): WarmState {
  return shared().state;
}

async function ping(): Promise<void> {
  const base = process.env.APP_URL?.replace(/\/$/, "");
  if (!base || !base.startsWith("https://")) return;
  try {
    const response = await fetch(`${base}/api/health`, { cache: "no-store" });
    if (response.ok) {
      const state = shared().state;
      state.pings += 1;
      state.lastAt = new Date().toISOString();
    }
  } catch {
    // A missed ping only means the next tick tries again.
  }
}

export function startKeepWarm(): void {
  const holder = shared();
  if (holder.started) return;
  holder.started = true;
  setTimeout(ping, FIRST_PING_MS).unref();
  setInterval(ping, INTERVAL_MS).unref();
}
