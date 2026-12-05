import type { Metadata } from "next";
import { ChessHub } from "@/components/chess/chess-hub";

export const metadata: Metadata = {
  title: "Shaxmat",
  description: "Sherigingiz bilan shaxmat: stol oching yoki kod bilan qo‘shiling.",
};

export default function ChessPage() {
  return <ChessHub />;
}
