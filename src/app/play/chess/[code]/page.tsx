import type { Metadata } from "next";
import { ChessRoom } from "@/components/chess/chess-board";

export const metadata: Metadata = {
  title: "Shaxmat stoli",
  description: "Sherigingiz bilan jonli shaxmat partiyasi.",
  robots: { index: false, follow: false },
};

export default async function ChessRoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  return <ChessRoom code={normalized} />;
}
