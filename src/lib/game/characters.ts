export type CharacterId =
  | "don"
  | "diva"
  | "consul"
  | "detective"
  | "doctor"
  | "reporter"
  | "maestro"
  | "widow"
  | "boxer"
  | "heir";

export type CharacterChoice = CharacterId | "random";

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  shortName: string;
  epithet: string;
  blurb: string;
  coat: string;
  accent: string;
  skin: string;
  hat: "fedora" | "cloche" | "none";
  height: number;
}

export const CHARACTERS: CharacterMeta[] = [
  {
    id: "don",
    name: "Don Salvatore",
    shortName: "Don",
    epithet: "Sahna egasi",
    blurb: "Qora palto, og‘ir qadam. Uning soviq xotirjamligi xonani boshqaradi.",
    coat: "#241a2c",
    accent: "#ff4d6d",
    skin: "#c99a7c",
    hat: "fedora",
    height: 1.04,
  },
  {
    id: "diva",
    name: "Vera La Nuit",
    shortName: "Vera",
    epithet: "Tunning yulduzi",
    blurb: "Qizil ipak va marjon. U har bir suhbatni sahnaga aylantiradi.",
    coat: "#4a1b2c",
    accent: "#ff8fa3",
    skin: "#d8ab8b",
    hat: "cloche",
    height: 0.98,
  },
  {
    id: "consul",
    name: "Konsul Karim",
    shortName: "Karim",
    epithet: "Sovuq ong",
    blurb: "Har bir gapni o‘lchaydi. Xonadagi eng qisqa jumla uniki bo‘ladi.",
    coat: "#1b2838",
    accent: "#8fc7e8",
    skin: "#b98565",
    hat: "none",
    height: 1.02,
  },
  {
    id: "detective",
    name: "Tergovchi Nodira",
    shortName: "Nodira",
    epithet: "Ko‘rinmas ko‘z",
    blurb: "Chiroq ostida emas, soyada kuzatadi. Detallar unga gapirib beradi.",
    coat: "#25302a",
    accent: "#d5b26f",
    skin: "#c99a7c",
    hat: "fedora",
    height: 0.96,
  },
  {
    id: "doctor",
    name: "Doktor Iskandar",
    shortName: "Iskandar",
    epithet: "Jim qo‘l",
    blurb: "Hech kim ko‘rmaganda ham yordam beradi. Qo‘llari tunda ishlaydi.",
    coat: "#1d2b2b",
    accent: "#8fe0c8",
    skin: "#b98565",
    hat: "none",
    height: 1.0,
  },
  {
    id: "reporter",
    name: "Jurnalist Sevara",
    shortName: "Sevara",
    epithet: "Shovqinli haqiqat",
    blurb: "Savollari pichoqdek. U javob olmaguncha stolni tark etmaydi.",
    coat: "#31301d",
    accent: "#edd08a",
    skin: "#d8ab8b",
    hat: "cloche",
    height: 0.94,
  },
  {
    id: "maestro",
    name: "Maestro Aliyev",
    shortName: "Aliyev",
    epithet: "Orkestr niqobi",
    blurb: "Dirijyor tayoqchasi o‘rniga qalam. U orkestrni ham, guvohlarni ham boshqaradi.",
    coat: "#221c17",
    accent: "#e8c07a",
    skin: "#c99a7c",
    hat: "none",
    height: 1.03,
  },
  {
    id: "widow",
    name: "Madam Roza",
    shortName: "Roza",
    epithet: "Qora parda",
    blurb: "Yuzini to‘r bosgan, ovozini esa hech kim eslay olmaydi. Faqat marhumlarni kutadi.",
    coat: "#1c1420",
    accent: "#c9a6d9",
    skin: "#d8ab8b",
    hat: "cloche",
    height: 0.97,
  },
  {
    id: "boxer",
    name: "Temur Cho‘yan",
    shortName: "Temur",
    epithet: "Ring soyasi",
    blurb: "Mushtlari hikoya, chandiqlari guvoh. U jismonan kuchli, lekin stolda jim.",
    coat: "#2a1f1b",
    accent: "#ff7a59",
    skin: "#b98565",
    hat: "none",
    height: 1.08,
  },
  {
    id: "heir",
    name: "Leyla Voss",
    shortName: "Leyla",
    epithet: "Merosxo‘r",
    blurb: "Bankirning qizi, lekin hisobni o‘zi yuritadi. Har bir sovg‘aning narxini biladi.",
    coat: "#1b2331",
    accent: "#9fd4ff",
    skin: "#c99a7c",
    hat: "cloche",
    height: 0.95,
  },
];

export const CHARACTER_IDS = CHARACTERS.map((c) => c.id);

export function isCharacterId(value: unknown): value is CharacterId {
  return typeof value === "string" && CHARACTER_IDS.includes(value as CharacterId);
}

export function pickRandomCharacter(random: () => number = Math.random): CharacterId {
  const index = Math.min(CHARACTER_IDS.length - 1, Math.floor(random() * CHARACTER_IDS.length));
  return CHARACTER_IDS[index];
}

export function resolveCharacter(choice: CharacterChoice, random: () => number = Math.random): CharacterId {
  return choice === "random" ? pickRandomCharacter(random) : choice;
}

export function getCharacter(id: CharacterId): CharacterMeta {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
