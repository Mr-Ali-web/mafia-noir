import type { RoleId, Team } from "./types";

export interface RoleMeta {
  id: RoleId;
  name: string;
  team: Team;
  ability: string;
  detail: string;
  glyph: string;
}

export const ROLES: Record<RoleId, RoleMeta> = {
  don: {
    id: "don",
    name: "Don",
    team: "mafia",
    ability: "Kechasi qurbonni tanlaydi",
    detail:
      "Mafiya guruhining boshlig‘i. Kechasi bitta o‘yinchini nishonga oladi, kunduzi esa o‘zini begunoh ko‘rsatadi.",
    glyph: "♛",
  },
  mafia: {
    id: "mafia",
    name: "Mafiya",
    team: "mafia",
    ability: "Don bilan birga harakat qiladi",
    detail:
      "Don bilan bir jamoada. Kechasi kim o‘ldirilishini biladi, kunduzi shahar oldida niqob kiyadi.",
    glyph: "♠",
  },
  commissar: {
    id: "commissar",
    name: "Komissar",
    team: "town",
    ability: "Kechasi tomonni tekshiradi",
    detail:
      "Har kecha bitta o‘yinchining mafiya yoki shahar tomonida ekanini biladi. Natijani faqat o‘zi ko‘radi.",
    glyph: "✦",
  },
  doctor: {
    id: "doctor",
    name: "Doktor",
    team: "town",
    ability: "Kechasi o‘limdan saqlaydi",
    detail:
      "Har kecha bitta o‘yinchini himoya qiladi. Himoya o‘z vaqtida tushsa, tonggi xabar o‘limsiz chiqadi.",
    glyph: "✚",
  },
  civilian: {
    id: "civilian",
    name: "Fuqaro",
    team: "town",
    ability: "Mantiq va ovoz kuchi",
    detail:
      "Maxsus qobiliyati yo‘q, lekin shaharning asosiy quroli — kuzatuv, savol va dadil ovoz.",
    glyph: "◈",
  },
};

export const ROLE_POOL: RoleId[] = ["don", "mafia", "commissar", "doctor", "civilian"];

export function roleDistribution(playerCount: number): RoleId[] {
  const n = Math.max(5, Math.min(10, playerCount));
  const mafiaCount = Math.max(2, Math.floor(n / 3));
  const roles: RoleId[] = ["don", "commissar", "doctor"];
  for (let i = 1; i < mafiaCount; i += 1) roles.push("mafia");
  while (roles.length < n) roles.push("civilian");
  return roles.slice(0, n);
}

export function teamOf(role: RoleId): Team {
  return ROLES[role].team;
}

export function roleName(role: RoleId): string {
  return ROLES[role].name;
}
