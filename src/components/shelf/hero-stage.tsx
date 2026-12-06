"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useInViewport, useReducedMotion, supportsWebGL } from "@/lib/client/use-environment";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false });

function StageLoading() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <span className="stage-loader" aria-hidden />
    </div>
  );
}

function StageFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div className="stage-fallback-glow" aria-hidden />
      <div className="relative flex flex-col items-center gap-3 px-6 text-center">
        <div className="stage-fallback-piece" aria-hidden>
          <svg viewBox="0 0 120 160" width="96" height="128">
            <defs>
              <linearGradient id="fb-piece" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff6e6" />
                <stop offset="55%" stopColor="#f0e4cd" />
                <stop offset="100%" stopColor="#c9b99c" />
              </linearGradient>
            </defs>
            <g fill="url(#fb-piece)">
              <path d="M36 138h48l-5-10H41z" />
              <rect x="30" y="140" width="60" height="9" rx="4" />
              <path d="M42 128h36l-5-16H47z" />
              <path d="M47 112h26l-3-40c8-4 10-12 6-18-5-8-17-8-22 0-4 6-2 14 6 18l-3 40z" />
              <circle cx="60" cy="40" r="13" />
            </g>
            <ellipse cx="60" cy="152" rx="42" ry="5" fill="#ff4d6d" opacity="0.25" />
          </svg>
        </div>
        <p className="max-w-[26ch] text-[12px] leading-relaxed text-[#b9b1c9]">
          3D sahna bu qurilmada ochilmadi — o‘yinlar baribir ishlaydi.
        </p>
      </div>
    </div>
  );
}

export function HeroStage({ label }: { label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inView = useInViewport(wrap);
  const reduced = useReducedMotion();
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setWebgl(supportsWebGL());
  }, []);

  return (
    <div ref={wrap} className="stage-card" role="img" aria-label={label}>
      <div className="stage-card__light" aria-hidden />
      <div className="absolute inset-0">
        {webgl === false ? (
          <StageFallback />
        ) : webgl === null ? (
          <StageLoading />
        ) : (
          <HeroScene reduced={reduced} paused={!inView} />
        )}
      </div>
    </div>
  );
}
