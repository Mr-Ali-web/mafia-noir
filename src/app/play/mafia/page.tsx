import type { Metadata } from "next";
import { PlayHub } from "@/components/play/play-hub";

export const metadata: Metadata = {
  title: "Mafia — xona",
  description: "Yangi mafiya xonasi och yoki do‘sting kodini kiriting.",
};

export default async function MafiaPage({
  searchParams,
}: {
  searchParams: Promise<{ join?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.join) ? params.join[0] : params.join;
  const initialCode = (raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
  return <PlayHub initialCode={initialCode} />;
}
