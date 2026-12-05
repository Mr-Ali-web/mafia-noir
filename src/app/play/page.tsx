import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GameShelf } from "@/components/shelf/game-shelf";

export const metadata: Metadata = {
  title: "O‘yinlar javoni",
  description:
    "Shaxmat, mafia va besh qisqa o‘yin bir joyda. Sherik bilan o‘ynang yoki bir bosishda boshlang.",
};

export default async function PlayPage({
  searchParams,
}: {
  searchParams: Promise<{ join?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.join) ? params.join[0] : params.join;
  const code = (raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
  if (code) redirect(`/play/mafia?join=${encodeURIComponent(code)}`);
  return <GameShelf />;
}
