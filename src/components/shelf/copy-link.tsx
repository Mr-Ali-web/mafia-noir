"use client";

import { useEffect, useRef, useState } from "react";

export function CopyLinkButton({ className = "shelf-btn shelf-btn-ghost" }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + "/play");
    } catch {
      const input = document.createElement("textarea");
      input.value = window.location.origin + "/play";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? "Havola nusxalandi" : "Do‘stni taklif qilish"}
    </button>
  );
}
