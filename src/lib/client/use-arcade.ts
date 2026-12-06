"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ArcadeGame } from "@/lib/arcade/catalog";
import { FALLBACK_GAMES } from "@/lib/arcade/fallback";
import { readArcadeCache, writeArcadeCache } from "@/lib/client/arcade-cache";

export type ArcadeStatus = "loading" | "ready" | "error";

export interface ArcadeCatalogState {
  games: ArcadeGame[];
  status: ArcadeStatus;
  source: "feed" | "fallback" | "cache" | null;
  retry: () => void;
}

interface ApiPayload {
  games?: ArcadeGame[];
  source?: "feed" | "fallback";
}

function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useArcadeCatalog(): ArcadeCatalogState {
  const [games, setGames] = useState<ArcadeGame[]>(FALLBACK_GAMES);
  const [status, setStatus] = useState<ArcadeStatus>("loading");
  const [source, setSource] = useState<ArcadeCatalogState["source"]>(null);
  const [attempt, setAttempt] = useState(0);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    const storage = browserStorage();
    const cached = attempt === 0 ? readArcadeCache(storage) : null;
    if (cached && cached.games.length > 0) {
      setGames(cached.games);
      setSource("cache");
      setStatus("ready");
    }

    const controller = new AbortController();
    setStatus((current) => (current === "ready" ? current : "loading"));

    fetch("/api/arcade/games", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return (await response.json()) as ApiPayload;
      })
      .then((payload) => {
        const next = Array.isArray(payload.games) ? payload.games : [];
        if (next.length === 0) throw new Error("empty catalog");
        if (!alive.current) return;
        setGames(next);
        setSource(payload.source === "fallback" ? "fallback" : "feed");
        setStatus("ready");
        writeArcadeCache(storage, next);
      })
      .catch((error: unknown) => {
        if (!alive.current || (error instanceof DOMException && error.name === "AbortError")) return;
        setStatus((current) => (current === "ready" ? current : "error"));
      });

    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  return { games, status, source, retry };
}
