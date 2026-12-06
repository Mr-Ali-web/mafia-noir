import type { Metadata, Viewport } from "next";
import { GameShelf } from "@/components/shelf/game-shelf";

export const metadata: Metadata = {
  title: "Noir Arena — mafia, shaxmat va 20+ arcade o‘yin",
  description:
    "Do‘stlaring bilan bir sahnada: 3D Mafia Noir, sherik bilan shaxmat va bir bosishda ochiladigan 20 ta litsenziyalangan arcade o‘yin.",
};

export const viewport: Viewport = {
  themeColor: "#F4F1FB",
};

export default function HomePage() {
  return <GameShelf />;
}
