"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RoomView } from "@/lib/game/types";
import { ApiError, fetchRoom, fetchRooms, sendAction, type RoomAction, type RoomsResponse } from "@/lib/client/api";
import { haptic } from "@/lib/telegram/webapp";

export type Notice = { kind: "error" | "success"; text: string } | null;

export function useRoom(code: string, token: string | null, enabled = true) {
  const [state, setState] = useState<RoomView | null>(null);
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const stateRef = useRef<RoomView | null>(null);

  useEffect(() => {
    if (!enabled || !token) {
      setLoading(false);
      return;
    }
    let active = true;
    let timer: number | undefined;
    let controller: AbortController | null = null;

    const tick = async () => {
      controller = new AbortController();
      try {
        const { state: next } = await fetchRoom(code, token, controller.signal);
        if (!active) return;
        stateRef.current = next;
        setState(next);
        setFatalError(null);
        setLoading(false);
        setSessionExpired(false);
      } catch (error) {
        if (!active) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (error instanceof ApiError) {
          if (error.status === 401) {
            setSessionExpired(true);
            setLoading(false);
            return;
          }
          if (error.status === 404) {
            setFatalError(error.message);
            setLoading(false);
            return;
          }
        }
        setLoading(false);
      }
      timer = window.setTimeout(tick, document.hidden ? 5000 : 1400);
    };

    void tick();
    const onVisible = () => {
      if (!document.hidden) {
        window.clearTimeout(timer);
        void tick();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      controller?.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [code, token, enabled]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const act = useCallback(
    async (action: RoomAction): Promise<{ ok: boolean; error?: string }> => {
      if (!token) return { ok: false, error: "Sessiya topilmadi" };
      setPending(action.type);
      try {
        const result = await sendAction(code, token, action);
        if (result.state) {
          stateRef.current = result.state;
          setState(result.state);
        }
        haptic("light");
        return { ok: true };
      } catch (error) {
        const message =
          error instanceof ApiError ? error.message : "Amal bajarilmadi. Qayta urinib ko‘r.";
        setNotice({ kind: "error", text: message });
        if (error instanceof ApiError && error.status === 401) setSessionExpired(true);
        haptic("error");
        return { ok: false, error: message };
      } finally {
        setPending(null);
      }
    },
    [code, token],
  );

  return {
    state,
    loading,
    fatalError,
    sessionExpired,
    pending,
    notice,
    act,
    setNotice,
    setState,
  };
}

export function useRooms() {
  const [data, setData] = useState<RoomsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const next = await fetchRooms();
      setData(next);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Xonalar ro‘yxati yuklanmadi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(load, 20_000);
    return () => window.clearInterval(timer);
  }, [load]);

  return { data, loading, error, reload: load };
}

export function usePhaseClock(state: RoomView | null) {
  const [now, setNow] = useState(() => Date.now());
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (!state) return;
    setOffset(state.serverNow - Date.now());
  }, [state]);

  useEffect(() => {
    if (!state?.phaseEndsAt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [state?.phaseEndsAt, state?.round, state?.phase]);

  if (!state?.phaseEndsAt) return { remaining: 0, total: 0 };
  const remaining = Math.max(0, state.phaseEndsAt - (now + offset));
  const phaseSeconds =
    state.phase === "night"
      ? state.settings.nightSeconds
      : state.phase === "day"
        ? state.settings.daySeconds
        : state.phase === "vote"
          ? state.settings.voteSeconds
          : state.phase === "dawn"
            ? 8
            : 9;
  return { remaining, total: phaseSeconds * 1000 };
}

export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
