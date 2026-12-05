import type { Metadata, Viewport } from "next";
import { GameShelf } from "@/components/shelf/game-shelf";

export const metadata: Metadata = {
  title: "O‘yinlar javoni — sherik bilan va bir bosishda",
  description:
    "Shaxmat, mafia va sakkiz qisqa o‘yin bir joyda: 2048, juftliklar, ilon, nishon, mina maydoni, sirpanish, tez hisob va X-O.",
};

export const viewport: Viewport = {
  themeColor: "#F4F1FB",
};

export default function HomePage() {
  return <GameShelf />;
}
