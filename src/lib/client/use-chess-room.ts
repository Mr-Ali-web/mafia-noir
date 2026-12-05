"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChessView } from "@/lib/chess/rooms";
import {
  fetchChessState,
  loadChessSession,
  sendChessAction,
  type ChessAction,
} from "@/lib/client/chess-api";

const POLL_MS = 1400;

export function useChessRoom(code: string) {
  const [state, setState] = useState<ChessView | null>(null);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);
  const token = useRef<string | null>(loadChessSession(code)?.token ?? null);

  const refresh = useCallback(async () => {
    try {
      const result = await fetchChessState(code, token.current);
      if (!mounted.current) return;
      setState(result.state);
      setFatalError(null);
    } catch (error) {
      if (!mounted.current) return;
      const message = error instanceof Error ? error.message : "Xona yuklanmadi";
      setFatalError(message);
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    mounted.current = true;
    void refresh();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, POLL_MS);
    return () => {
      mounted.current = false;
      window.clearInterval(timer);
    };
  }, [refresh]);

  const act = useCallback(
    async (action: ChessAction) => {
      const session = loadChessSession(code);
      if (!session) {
        setNotice("Sessiya topilmadi — stolga qayta kiring");
        return false;
      }
      token.current = session.token;
      setPending(true);
      setNotice(null);
      try {
        const result = await sendChessAction(code, session.token, action);
        if (!mounted.current) return true;
        setState(result.state);
        return true;
      } catch (error) {
        if (!mounted.current) return false;
        setNotice(error instanceof Error ? error.message : "Amal bajarilmadi");
        void refresh();
        return false;
      } finally {
        if (mounted.current) setPending(false);
      }
    },
    [code, refresh],
  );

  const adopt = useCallback((next: ChessView, nextToken: string) => {
    token.current = nextToken;
    setState(next);
    setFatalError(null);
    setLoading(false);
  }, []);

  return {
    state,
    loading,
    fatalError,
    notice,
    pending,
    refresh,
    act,
    adopt,
    setNotice,
  };
}
