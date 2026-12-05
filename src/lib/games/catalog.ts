export type GameCategory = "partner" | "quick";

export interface GameMeta {
  id: string;
  title: string;
  tagline: string;
  players: string;
  minutes: string;
  href: string;
  category: GameCategory;
  accent: string;
  badge?: string;
}

export const GAMES: GameMeta[] = [
  {
    id: "chess",
    title: "Shaxmat",
    tagline: "Sherigingiz bilan navbatma-navbat. To‘liq qoidalar: rokirovka, o‘tish va piyoda ko‘tarilishi.",
    players: "2",
    minutes: "10–30",
    href: "/play/chess",
    category: "partner",
    accent: "#5B3DF5",
    badge: "Yangi",
  },
  {
    id: "mafia",
    title: "Mafia Noir",
    tagline: "5–10 kishilik davra: yashirin rollar, kecha harakatlari va jamoaviy ovoz berish.",
    players: "5–10",
    minutes: "10–25",
    href: "/play/mafia",
    category: "partner",
    accent: "#FF4D6D",
    badge: "3D stol",
  },
  {
    id: "tic-tac-toe",
    title: "X va O",
    tagline: "Aqlli botga qarshi o‘ynang yoki bitta qurilmada do‘stingiz bilan navbat oling.",
    players: "1–2",
    minutes: "2",
    href: "/games/tic-tac-toe",
    category: "quick",
    accent: "#0F9E93",
  },
  {
    id: "2048",
    title: "2048",
    tagline: "Bir xil sonlarni qo‘shib kattalashtiring va 2048 katakka yeting.",
    players: "1",
    minutes: "3–10",
    href: "/games/2048",
    category: "quick",
    accent: "#D97706",
  },
  {
    id: "memory",
    title: "Juftliklar",
    tagline: "16 kartadan 8 juftlikni eng kam yurishda oching.",
    players: "1",
    minutes: "2–5",
    href: "/games/memory",
    category: "quick",
    accent: "#2563EB",
  },
  {
    id: "snake",
    title: "Ilon",
    tagline: "Olmalarni yeb o‘sing, devorga yoki o‘z dumingizga urilmang.",
    players: "1",
    minutes: "2–4",
    href: "/games/snake",
    category: "quick",
    accent: "#15803D",
  },
  {
    id: "reaction",
    title: "Nishon",
    tagline: "30 soniyada paydo bo‘lgan nishonlarni bosing — aniqlik ham, tezlik ham muhim.",
    players: "1",
    minutes: "1",
    href: "/games/reaction",
    category: "quick",
    accent: "#DB2777",
  },
];

export const PARTNER_GAMES = GAMES.filter((game) => game.category === "partner");
export const QUICK_GAMES = GAMES.filter((game) => game.category === "quick");

export function gameById(id: string): GameMeta | null {
  return GAMES.find((game) => game.id === id) ?? null;
}
