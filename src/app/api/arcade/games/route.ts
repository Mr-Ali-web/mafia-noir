import { NextResponse } from "next/server";
import { getArcadeCatalog } from "@/lib/arcade/feed";

export const dynamic = "force-dynamic";

export async function GET() {
  const catalog = await getArcadeCatalog();
  return NextResponse.json(
    {
      games: catalog.games,
      source: catalog.source,
      fetchedAt: catalog.fetchedAt,
    },
    {
      headers: {
        "cache-control": "public, max-age=300, stale-while-revalidate=3600",
      },
    },
  );
}
