const common = {
  role: "img" as const,
  "aria-hidden": true,
};

function ChessArt() {
  const squares = Array.from({ length: 16 }).map((_, index) => {
    const file = index % 4;
    const rank = Math.floor(index / 4);
    if ((file + rank) % 2 === 0) return null;
    return (
      <rect key={index} x={40 + file * 18} y={14 + rank * 18} width="18" height="18" fill="#E7E0FB" />
    );
  });
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <rect x="34" y="8" width="84" height="84" rx="12" fill="#fff" stroke="#D9D0F6" />
      <g>{squares}</g>
      <text x="76" y="72" textAnchor="middle" fontSize="58" fontFamily="Georgia, serif" fill="#1A1533">
        ♞
      </text>
      <circle cx="124" cy="18" r="10" fill="#5B3DF5" opacity="0.16" />
      <circle cx="128" cy="88" r="7" fill="#5B3DF5" opacity="0.28" />
    </svg>
  );
}

function MafiaArt() {
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <circle cx="126" cy="24" r="13" fill="#FFC2CF" />
      <path d="M40 66q40-14 80 0-40 16-80 0Z" fill="#1A1533" />
      <path d="M58 66q2-34 22-34t22 34q-22 8-44 0Z" fill="#1A1533" />
      <rect x="54" y="58" width="52" height="7" rx="3.5" fill="#FF4D6D" />
      <path d="M30 80h40" stroke="#FF4D6D" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      <circle cx="30" cy="30" r="3" fill="#FF4D6D" opacity="0.5" />
      <circle cx="44" cy="20" r="2" fill="#FF4D6D" opacity="0.35" />
    </svg>
  );
}

function ArcadeArt() {
  const tiles = [
    { x: 24, y: 16, fill: "#0F9E93" },
    { x: 58, y: 16, fill: "#FFB455" },
    { x: 92, y: 16, fill: "#F45ECB" },
    { x: 24, y: 46, fill: "#57A6FF" },
    { x: 58, y: 46, fill: "#3DDC97" },
    { x: 92, y: 46, fill: "#FF4D6D" },
  ];
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <rect x="12" y="8" width="110" height="84" rx="12" fill="#15161F" />
      {tiles.map((tile) => (
        <rect
          key={`${tile.x}-${tile.y}`}
          x={tile.x}
          y={tile.y}
          width="28"
          height="22"
          rx="6"
          fill={tile.fill}
          opacity="0.9"
        />
      ))}
      <rect x="128" y="24" width="16" height="52" rx="8" fill="#0F9E93" opacity="0.2" />
      <circle cx="136" cy="36" r="5" fill="#0F9E93" />
      <circle cx="136" cy="56" r="3.4" fill="#FFB455" />
      <circle cx="136" cy="68" r="3.4" fill="#FF4D6D" />
    </svg>
  );
}

const ART: Record<string, () => React.JSX.Element> = {
  chess: ChessArt,
  mafia: MafiaArt,
  arcade: ArcadeArt,
};

export function GameArt({ id, className }: { id: string; className?: string }) {
  const Art = ART[id] ?? ArcadeArt;
  return (
    <span className={className} style={{ display: "contents" }}>
      <Art />
    </span>
  );
}
