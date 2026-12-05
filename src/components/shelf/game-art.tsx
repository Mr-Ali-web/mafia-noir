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

function NumbersArt() {
  const tiles = [
    { x: 22, y: 20, label: "2", tone: "#F6E3C8", ink: "#8A5A12" },
    { x: 62, y: 20, label: "0", tone: "#F1D2A7", ink: "#8A5A12" },
    { x: 22, y: 60, label: "4", tone: "#EDBE79", ink: "#5C3A05" },
    { x: 62, y: 60, label: "8", tone: "#D97706", ink: "#fff" },
  ];
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <rect x="10" y="8" width="92" height="88" rx="12" fill="#B98237" opacity="0.18" />
      {tiles.map((tile) => (
        <g key={`${tile.x}-${tile.y}`}>
          <rect x={tile.x} y={tile.y} width="32" height="32" rx="8" fill={tile.tone} />
          <text
            x={tile.x + 16}
            y={tile.y + 23}
            textAnchor="middle"
            fontSize="18"
            fontWeight="700"
            fontFamily="Inter, system-ui, sans-serif"
            fill={tile.ink}
          >
            {tile.label}
          </text>
        </g>
      ))}
      <rect x="112" y="34" width="34" height="34" rx="9" fill="#D97706" transform="rotate(8 129 51)" />
      <text
        x="129"
        y="58"
        textAnchor="middle"
        fontSize="17"
        fontWeight="800"
        fontFamily="Inter, system-ui, sans-serif"
        fill="#fff"
        transform="rotate(8 129 51)"
      >
        16
      </text>
    </svg>
  );
}

function MemoryArt() {
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <g transform="rotate(-9 66 52)">
        <rect x="36" y="18" width="46" height="62" rx="10" fill="#fff" stroke="#B9CEF7" strokeWidth="2" />
        <path d="M59 38l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#2563EB" />
      </g>
      <g transform="rotate(7 100 52)">
        <rect x="86" y="18" width="46" height="62" rx="10" fill="#2563EB" />
        <path
          d="M109 58c-9-6-13-11-13-17a7 7 0 0 1 13-4 7 7 0 0 1 13 4c0 6-4 11-13 17Z"
          fill="#fff"
        />
      </g>
    </svg>
  );
}

function SnakeArt() {
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path
          d="M30 76h28a10 10 0 0 0 10-10V52a10 10 0 0 1 10-10h14"
          stroke="#15803D"
          strokeWidth="16"
        />
        <path
          d="M30 76h28a10 10 0 0 0 10-10V52a10 10 0 0 1 10-10h14"
          stroke="#3FBF62"
          strokeWidth="8"
        />
      </g>
      <circle cx="96" cy="42" r="13" fill="#15803D" />
      <circle cx="101" cy="38" r="3" fill="#fff" />
      <circle cx="122" cy="70" r="9" fill="#EF4444" />
      <path d="M122 63q4-4 7-3" stroke="#15803D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function ReactionArt() {
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <circle cx="80" cy="50" r="34" fill="none" stroke="#F9C2DC" strokeWidth="2" />
      <circle cx="80" cy="50" r="22" fill="none" stroke="#F081B8" strokeWidth="2" />
      <circle cx="80" cy="50" r="10" fill="#DB2777" />
      <circle cx="80" cy="50" r="3" fill="#fff" />
      <path d="M80 8v14M80 78v14M38 50H24M136 50h-14" stroke="#DB2777" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="126" cy="30" r="12" fill="#FCE7F3" />
      <path d="M121 30h10M126 25v10" stroke="#DB2777" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function CrossArt() {
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <rect x="38" y="10" width="84" height="84" rx="14" fill="#fff" stroke="#BFE8E3" strokeWidth="2" />
      <path d="M66 10v84M94 10v84M38 38h84M38 66h84" stroke="#D7F1EE" strokeWidth="3" />
      <path d="M48 20l11 11M59 20L48 31" stroke="#0F9E93" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="52" r="8" fill="none" stroke="#F59E0B" strokeWidth="4" />
      <path d="M100 76l11 11M111 76l-11 11" stroke="#0F9E93" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function MinesArt() {
  const cells = Array.from({ length: 16 }).map((_, index) => {
    const file = index % 4;
    const rank = Math.floor(index / 4);
    return { x: 28 + file * 19, y: 12 + rank * 19, filled: (file + rank) % 3 === 0 };
  });
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <rect x="22" y="6" width="86" height="86" rx="12" fill="#fff" stroke="#D8CCF7" />
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width="16"
          height="16"
          rx="4"
          fill={cell.filled ? "#E4D9FF" : "#F4F1FB"}
        />
      ))}
      <circle cx="60" cy="45" r="7" fill="#6D28D9" />
      <path d="M60 33v-6M60 63v-6M48 45h-6M78 45h-6" stroke="#6D28D9" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M118 30l10-10M128 30l-10-10" stroke="#6D28D9" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <circle cx="128" cy="64" r="12" fill="#F3EEFF" />
      <path d="M123 64l3 3 6-7" stroke="#6D28D9" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function SlideArt() {
  const tiles = [1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <rect x="34" y="6" width="92" height="92" rx="14" fill="#E0F2FE" />
      {tiles.map((tile, index) => {
        const file = index % 3;
        const rank = Math.floor(index / 3);
        return (
          <g key={tile}>
            <rect x={40 + file * 28} y={12 + rank * 28} width="26" height="26" rx="7" fill="#fff" />
            <text
              x={53 + file * 28}
              y={30 + rank * 28}
              textAnchor="middle"
              fontSize="14"
              fontWeight="700"
              fontFamily="Inter, system-ui, sans-serif"
              fill="#1A1533"
            >
              {tile}
            </text>
          </g>
        );
      })}
      <rect x="124" y="20" width="24" height="24" rx="7" fill="#0EA5E9" opacity="0.2" />
      <path d="M128 32h16M140 26l6 6-6 6" stroke="#0EA5E9" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MathArt() {
  return (
    <svg viewBox="0 0 160 100" {...common}>
      <rect x="24" y="10" width="112" height="80" rx="16" fill="#FFF3E6" />
      <text
        x="80"
        y="42"
        textAnchor="middle"
        fontSize="20"
        fontWeight="800"
        fontFamily="Inter, system-ui, sans-serif"
        fill="#EF6C00"
      >
        7 + 8
      </text>
      <rect x="56" y="54" width="48" height="24" rx="8" fill="#fff" stroke="#F7C79B" strokeWidth="2" />
      <text
        x="80"
        y="71"
        textAnchor="middle"
        fontSize="15"
        fontWeight="700"
        fontFamily="Inter, system-ui, sans-serif"
        fill="#1A1533"
      >
        15
      </text>
      <circle cx="128" cy="26" r="11" fill="#EF6C00" />
      <path d="M123 26l4 4 6-8" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M32 70l4 4M36 70l-4 4M32 82l4 4M36 82l-4 4" stroke="#F0A868" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const ART: Record<string, () => React.JSX.Element> = {
  chess: ChessArt,
  mafia: MafiaArt,
  "2048": NumbersArt,
  memory: MemoryArt,
  snake: SnakeArt,
  reaction: ReactionArt,
  "tic-tac-toe": CrossArt,
  minesweeper: MinesArt,
  slide: SlideArt,
  "math-sprint": MathArt,
};

export function GameArt({ id, className }: { id: string; className?: string }) {
  const Art = ART[id] ?? CrossArt;
  return (
    <span className={className} style={{ display: "contents" }}>
      <Art />
    </span>
  );
}
