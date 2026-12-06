import { notFound, redirect } from "next/navigation";
import { gameById } from "@/lib/games/catalog";

export default async function QuickGamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const game = gameById(id);
  if (!game) notFound();
  redirect(game.href);
}
