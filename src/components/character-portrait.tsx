"use client";

import { getCharacter, type CharacterId } from "@/lib/game/characters";

export function CharacterPortrait({
  character,
  size = 44,
  muted = false,
  className = "",
  alt,
}: {
  character: CharacterId;
  size?: number;
  muted?: boolean;
  className?: string;
  alt?: string;
}) {
  const meta = getCharacter(character);
  const tone = muted ? "m" : "f";
  const bg = `portrait-bg-${meta.id}-${tone}`;
  const glow = `portrait-glow-${meta.id}-${tone}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={alt ?? `${meta.name} portreti`}
      className={className}
      style={{ borderRadius: Math.max(10, size * 0.28), flexShrink: 0 }}
    >
      <defs>
        <radialGradient id={glow} cx="50%" cy="18%" r="80%">
          <stop offset="0%" stopColor={meta.accent} stopOpacity={muted ? 0.18 : 0.42} />
          <stop offset="100%" stopColor="#101019" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bg} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b1a26" />
          <stop offset="100%" stopColor="#0d0d15" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${bg})`} />
      <rect width="64" height="64" rx="16" fill={`url(#${glow})`} />
      <rect x="0.5" y="0.5" width="63" height="63" rx="15.5" fill="none" stroke={meta.accent} strokeOpacity={muted ? 0.18 : 0.32} />
      <g opacity={muted ? 0.45 : 1}>
        <circle cx="32" cy="26" r="9.5" fill={meta.skin} opacity="0.9" />
        <path
          d="M15 56c1.4-10.6 8.4-16 17-16s15.6 5.4 17 16H15Z"
          fill={meta.coat}
          stroke={meta.accent}
          strokeOpacity="0.25"
          strokeWidth="1"
        />
        <path d="M27 38.5 32 50l5-11.5-5 3.4-5-3.4Z" fill={meta.accent} />
        {meta.hat === "fedora" ? (
          <g>
            <path d="M18.5 19.6c0-3.3 6-5.8 13.5-5.8s13.5 2.5 13.5 5.8c0 2.2-5.9 3.7-13.5 3.7s-13.5-1.5-13.5-3.7Z" fill="#15131c" />
            <path d="M23.8 19.4V12c0-1.9 3.6-3.2 8.2-3.2s8.2 1.3 8.2 3.2v7.4c-2.4 1-5.2 1.5-8.2 1.5s-5.8-.5-8.2-1.5Z" fill="#191722" />
            <rect x="23.8" y="15.4" width="16.4" height="1.7" rx="0.85" fill={meta.accent} opacity="0.85" />
          </g>
        ) : null}
        {meta.hat === "cloche" ? (
          <g>
            <path d="M21 20.5c0-5 5-8.7 11-8.7s11 3.7 11 8.7c0 2.2-4.9 3.9-11 3.9s-11-1.7-11-3.9Z" fill="#15131c" />
            <rect x="20" y="18.8" width="24" height="2" rx="1" fill={meta.accent} opacity="0.7" />
          </g>
        ) : null}
      </g>
    </svg>
  );
}
