"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { CharacterId } from "@/lib/game/characters";
import { useInViewport, useReducedMotion, supportsWebGL } from "@/lib/client/use-environment";
import type { TableSeat } from "./scene-canvas";

const SceneCanvas = dynamic(() => import("./scene-canvas"), {
  ssr: false,
  loading: () => <StageLoading />,
});

function StageLoading() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0d0d16]">
      <div className="flex flex-col items-center gap-3">
        <span className="stage-loader" aria-hidden />
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#a9a2b5]">
          Sahna tayyorlanmoqda
        </span>
      </div>
    </div>
  );
}

function StageFallback() {
  return (
    <div className="relative flex h-full w-full items-end justify-center bg-[radial-gradient(120%_90%_at_50%_0%,#2a1a24_0%,#0d0d16_58%)] p-6">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full opacity-70" aria-hidden>
        <defs>
          <radialGradient id="fb-glow" cx="50%" cy="18%" r="55%">
            <stop offset="0%" stopColor="#ffe2c4" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ffe2c4" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fb-coat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a2233" />
            <stop offset="100%" stopColor="#12101a" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#fb-glow)" />
        <g fill="url(#fb-coat)">
          <path d="M120 300c0-52 16-80 44-80s44 28 44 80H120Z" />
          <ellipse cx="164" cy="196" rx="19" ry="21" fill="#c99a7c" />
          <path d="M141 190c0-13 10-21 23-21s23 8 23 21c0 6-10 9-23 9s-23-3-23-9Z" fill="#0f0e16" />
          <path d="M236 300c0-46 14-72 38-72s38 26 38 72h-76Z" opacity="0.75" />
          <ellipse cx="274" cy="208" rx="16" ry="18" fill="#b98565" opacity="0.8" />
          <path d="M255 204c0-11 8-18 19-18s19 7 19 18c0 5-8 8-19 8s-19-3-19-8Z" fill="#0f0e16" opacity="0.8" />
        </g>
        <ellipse cx="200" cy="292" rx="120" ry="12" fill="#ff4d6d" opacity="0.12" />
      </svg>
      <p className="relative z-10 max-w-xs pb-4 text-center text-xs leading-relaxed text-[#a9a2b5]">
        3D sahna bu qurilmada ochilmadi. Brauzer WebGL’ni qo‘llab-quvvatlashi kerak — o‘yin baribir
        ishlaydi.
      </p>
    </div>
  );
}

export interface StageFrameProps {
  variant: "hero" | "table";
  selected?: CharacterId;
  seats?: TableSeat[];
  seatCount?: number;
  onSelect?: (id: string) => void;
  label: string;
  className?: string;
  children?: React.ReactNode;
}

export function StageFrame({
  variant,
  selected,
  seats,
  seatCount,
  onSelect,
  label,
  className = "",
  children,
}: StageFrameProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInViewport(wrap);
  const reduced = useReducedMotion();
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setWebgl(supportsWebGL());
  }, []);

  return (
    <div
      ref={wrap}
      className={`stage-frame relative overflow-hidden rounded-2xl border border-[rgba(245,240,232,0.12)] bg-[#0d0d16] ${className}`}
    >
      <div className="absolute inset-0">
        {webgl === false ? (
          <StageFallback />
        ) : (
          <SceneCanvas
            variant={variant}
            selected={selected}
            seats={seats}
            seatCount={seatCount}
            reduced={reduced}
            paused={!inView}
            onSelect={onSelect}
            label={label}
          />
        )}
      </div>
      {children}
    </div>
  );
}
