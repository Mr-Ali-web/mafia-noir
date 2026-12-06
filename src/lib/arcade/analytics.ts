export type ArcadeEventName = "arcade.open" | "arcade.finish" | "arcade.error";

export interface ArcadeEvent {
  event: ArcadeEventName;
  gameId: string;
  gameTitle: string;
  at: number;
  channel: "telegram" | "web";
  seconds?: number;
}

export function buildArcadeEvent(
  event: ArcadeEventName,
  game: { id: string; title: string },
  channel: ArcadeEvent["channel"],
  now = Date.now(),
  seconds?: number,
): ArcadeEvent {
  return {
    event,
    gameId: game.id,
    gameTitle: game.title.slice(0, 80),
    at: now,
    channel,
    ...(typeof seconds === "number" && seconds >= 0 ? { seconds: Math.round(seconds) } : {}),
  };
}

export function trackArcadeEvent(payload: ArcadeEvent): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ArcadeEvent>("arcade:event", { detail: payload }));

  const endpoint = process.env.NEXT_PUBLIC_ARCADE_ANALYTICS_URL;
  if (!endpoint) return;
  try {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, new Blob([body], { type: "application/json" }));
    } else {
      void fetch(endpoint, { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
    }
  } catch {
    // Analytics must never break play; the event stays available on the DOM event above.
  }
}
