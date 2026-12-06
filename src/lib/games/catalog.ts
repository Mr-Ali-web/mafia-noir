export type GameCategory = "partner" | "arcade";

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
    id: "arcade",
    title: "Arcade",
    tagline: "Litsenziyalangan onlayn o‘yinlar to‘plami: har biri bir bosishda ochiladi, o‘rnatish kerak emas.",
    players: "1",
    minutes: "1–10",
    href: "/play/arcade",
    category: "arcade",
    accent: "#0F9E93",
    badge: "20 o‘yin",
  },
];

export const PARTNER_GAMES = GAMES.filter((game) => game.category === "partner");
export const ARCADE = GAMES.find((game) => game.id === "arcade") as GameMeta;

export function gameById(id: string): GameMeta | null {
  return GAMES.find((game) => game.id === id) ?? null;
}
