import type { Metadata, Viewport } from "next";
import { GameShelf } from "@/components/shelf/game-shelf";

export const metadata: Metadata = {
  title: "Mafia Noir — 3D mafia, shaxmat va 20 ta arcade o‘yin",
  description:
    "Sherik bilan 3D mafia va shaxmat, bir bosishda ochiladigan 20 ta litsenziyalangan arcade o‘yin.",
};

export const viewport: Viewport = {
  themeColor: "#F4F1FB",
};

export default function HomePage() {
  return <GameShelf />;
}
