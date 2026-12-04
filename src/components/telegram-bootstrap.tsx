"use client";

import { useEffect } from "react";
import { initTelegram } from "@/lib/telegram/webapp";

export function TelegramBootstrap() {
  useEffect(() => {
    void initTelegram();
  }, []);
  return null;
}
