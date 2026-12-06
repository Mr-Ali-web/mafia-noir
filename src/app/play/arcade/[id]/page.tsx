import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArcadePlayer } from "@/components/arcade/arcade-player";
import { findArcadeGame } from "@/lib/arcade/catalog";
import { getArcadeCatalog } from "@/lib/arcade/feed";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const catalog = await getArcadeCatalog();
  const game = findArcadeGame(catalog.games, id);
  if (!game) return { title: "O‘yin topilmadi — Arcade" };
  return {
    title: `${game.title} — Arcade`,
    description: `${game.title}: ${game.category} janridagi onlayn o‘yin. Brauzerda ochiladi, o‘rnatish kerak emas.`,
    robots: { index: false, follow: false },
  };
}

export default async function ArcadeGamePage({ params }: PageProps) {
  const { id } = await params;
  const catalog = await getArcadeCatalog();
  const game = findArcadeGame(catalog.games, id);
  if (!game) notFound();
  return <ArcadePlayer game={game} />;
}
