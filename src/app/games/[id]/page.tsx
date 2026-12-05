import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Game2048 } from "@/components/games/game-2048";
import { GameMathSprint } from "@/components/games/game-math-sprint";
import { GameMemory } from "@/components/games/game-memory";
import { GameMinesweeper } from "@/components/games/game-minesweeper";
import { GameReaction } from "@/components/games/game-reaction";
import { GameSlide } from "@/components/games/game-slide";
import { GameSnake } from "@/components/games/game-snake";
import { GameTicTacToe } from "@/components/games/game-tic-tac-toe";
import { gameById, QUICK_GAMES } from "@/lib/games/catalog";

const SCREENS: Record<string, () => React.JSX.Element> = {
  "2048": Game2048,
  memory: GameMemory,
  snake: GameSnake,
  reaction: GameReaction,
  "tic-tac-toe": GameTicTacToe,
  minesweeper: GameMinesweeper,
  slide: GameSlide,
  "math-sprint": GameMathSprint,
};

export function generateStaticParams() {
  return QUICK_GAMES.map((game) => ({ id: game.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const game = gameById(id);
  if (!game) return { title: "O‘yin topilmadi" };
  return { title: game.title, description: game.tagline };
}

export default async function QuickGamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const Screen = SCREENS[id];
  if (!Screen || !gameById(id)) notFound();
  return <Screen />;
}
